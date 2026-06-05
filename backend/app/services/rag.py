from pathlib import Path
import logging
from time import perf_counter
from typing import Any, Dict, List

from fastapi import HTTPException, status

CHUNK_SIZE = 500
CHUNK_OVERLAP = 50
COLLECTION_NAME = "dhiti_document_chunks"
CHROMA_PERSIST_DIR = Path(__file__).resolve().parents[2] / "chroma_db"
logger = logging.getLogger(__name__)
_rag_service_instance: "RAGService | None" = None


def _load_rag_dependencies() -> Dict[str, Any]:
    try:
        import chromadb
        from PyPDF2 import PdfReader
        from docx import Document as DocxDocument
        from sentence_transformers import SentenceTransformer
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"RAG dependencies unavailable: {exc}",
        )

    return {
        "chromadb": chromadb,
        "PdfReader": PdfReader,
        "DocxDocument": DocxDocument,
        "SentenceTransformer": SentenceTransformer,
    }


def _distance_to_similarity(distance: Any) -> float:
    return float(1.0 / (1.0 + float(distance)))


class RAGService:
    def __init__(self) -> None:
        imports_started_at = perf_counter()
        dependencies = _load_rag_dependencies()
        imports_ms = (perf_counter() - imports_started_at) * 1000
        self._pdf_reader = dependencies["PdfReader"]
        self._docx_document = dependencies["DocxDocument"]
        sentence_transformer = dependencies["SentenceTransformer"]
        chromadb = dependencies["chromadb"]

        embedder_started_at = perf_counter()
        CHROMA_PERSIST_DIR.mkdir(parents=True, exist_ok=True)
        self._embedder = sentence_transformer("all-MiniLM-L6-v2")
        embedder_init_ms = (perf_counter() - embedder_started_at) * 1000

        chroma_started_at = perf_counter()
        self._client = chromadb.PersistentClient(path=str(CHROMA_PERSIST_DIR))
        self._collection = self._client.get_or_create_collection(name=COLLECTION_NAME)
        chroma_init_ms = (perf_counter() - chroma_started_at) * 1000
        self.init_diagnostics = {
            "imports_ms": imports_ms,
            "embedder_init_ms": embedder_init_ms,
            "chroma_init_ms": chroma_init_ms,
            "total_init_ms": imports_ms + embedder_init_ms + chroma_init_ms,
        }

    def extract_text(self, file_path: str, file_type: str) -> str:
        # Read raw text from TXT, PDF, or DOCX before chunking it.
        path = Path(file_path)
        if file_type == ".txt":
            return path.read_text(encoding="utf-8", errors="ignore")

        if file_type == ".pdf":
            reader = self._pdf_reader(str(path))
            return "\n".join((page.extract_text() or "") for page in reader.pages)

        if file_type == ".docx":
            doc = self._docx_document(str(path))
            return "\n".join(paragraph.text for paragraph in doc.paragraphs)

        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type")

    def chunk_text(self, text: str) -> List[str]:
        # Break large text into overlapping chunks so retrieval has enough context.
        normalized = " ".join(text.split())
        if not normalized:
            return []

        chunks: List[str] = []
        step = CHUNK_SIZE - CHUNK_OVERLAP
        start = 0
        text_length = len(normalized)
        while start < text_length:
            end = min(start + CHUNK_SIZE, text_length)
            chunks.append(normalized[start:end])
            if end >= text_length:
                break
            start += step
        return chunks

    def index_document(self, document_id: str, user_id: str, file_path: str, file_type: str) -> int:
        # Full upload flow: read file -> chunk text -> embed chunks -> store in Chroma.
        text = self.extract_text(file_path=file_path, file_type=file_type)
        chunks = self.chunk_text(text)
        if not chunks:
            return 0

        embeddings = self._embedder.encode(chunks).tolist()
        ids = [f"{document_id}:{idx}" for idx in range(len(chunks))]
        metadatas = [
            {
                "document_id": document_id,
                "user_id": user_id,
                "chunk_index": idx,
                "chunk_size": CHUNK_SIZE,
                "chunk_overlap": CHUNK_OVERLAP,
            }
            for idx in range(len(chunks))
        ]
        self._collection.add(ids=ids, embeddings=embeddings, documents=chunks, metadatas=metadatas)
        return len(chunks)

    def delete_document_chunks(self, document_id: str, user_id: str) -> None:
        self._collection.delete(where={"$and": [{"document_id": document_id}, {"user_id": user_id}]})

    def _format_search_results(self, results: Dict[str, Any]) -> List[Dict[str, Any]]:
        documents = results.get("documents", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]
        distances = results.get("distances", [[]])[0]

        payload: List[Dict[str, Any]] = []
        for chunk_text, metadata, distance in zip(documents, metadatas, distances):
            payload.append(
                {
                    "chunk_text": chunk_text,
                    "document_id": metadata.get("document_id"),
                    "similarity_score": _distance_to_similarity(distance),
                }
            )
        return payload

    def search(self, query: str, user_id: str, limit: int = 5) -> List[Dict[str, Any]]:
        # Retrieve the closest chunks for one user's documents only.
        query_embedding = self._embedder.encode([query])[0].tolist()
        results = self._collection.query(
            query_embeddings=[query_embedding],
            n_results=limit,
            where={"user_id": user_id},
            include=["documents", "metadatas", "distances"],
        )
        return self._format_search_results(results)

    def search_with_diagnostics(self, query: str, user_id: str, limit: int = 5) -> Dict[str, Any]:
        # Same search as above, but also return timings for debugging slow requests.
        embedding_started_at = perf_counter()
        query_embedding = self._embedder.encode([query])[0].tolist()
        embedding_ms = (perf_counter() - embedding_started_at) * 1000

        retrieval_started_at = perf_counter()
        results = self._collection.query(
            query_embeddings=[query_embedding],
            n_results=limit,
            where={"user_id": user_id},
            include=["documents", "metadatas", "distances"],
        )
        rag_ms = (perf_counter() - retrieval_started_at) * 1000

        return {
            "results": self._format_search_results(results),
            "embedding_ms": embedding_ms,
            "rag_ms": rag_ms,
        }


def init_rag_service() -> RAGService:
    global _rag_service_instance

    if _rag_service_instance is not None:
        # Reuse the already loaded model instead of loading it again.
        logger.info("RAG_STARTUP: initialized=true reused_existing_instance=true")
        return _rag_service_instance

    startup_started_at = perf_counter()
    _rag_service_instance = RAGService()
    startup_total_ms = (perf_counter() - startup_started_at) * 1000
    diagnostics = _rag_service_instance.init_diagnostics
    logger.info(
        "RAG_STARTUP: initialized=true imports_ms=%.2f embedder_init_ms=%.2f chroma_init_ms=%.2f total_init_ms=%.2f startup_total_ms=%.2f",
        diagnostics.get("imports_ms", 0.0),
        diagnostics.get("embedder_init_ms", 0.0),
        diagnostics.get("chroma_init_ms", 0.0),
        diagnostics.get("total_init_ms", 0.0),
        startup_total_ms,
    )
    return _rag_service_instance


def get_rag_service() -> RAGService:
    global _rag_service_instance

    if _rag_service_instance is None:
        logger.warning("RAG_STARTUP: service_was_not_initialized_on_startup lazy_initializing=true")
        return init_rag_service()

    return _rag_service_instance

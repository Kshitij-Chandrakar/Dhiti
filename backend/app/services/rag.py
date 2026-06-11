from pathlib import Path
import logging
from time import perf_counter
from typing import Any, Dict, List

from fastapi import HTTPException, status

CHUNK_SIZE = 500
CHUNK_OVERLAP = 50
DEFAULT_RAG_TOP_K = 6
MIN_EXTRACTED_TEXT_LENGTH = 20
CHUNK_PREVIEW_LENGTH = 120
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
        self._embedding_model_name = "all-MiniLM-L6-v2"
        self._embedder = sentence_transformer(self._embedding_model_name)
        if hasattr(self._embedder, "get_embedding_dimension"):
            self._embedding_dimension = int(self._embedder.get_embedding_dimension())
        else:
            self._embedding_dimension = int(self._embedder.get_sentence_embedding_dimension())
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
        logger.info("[RAG Extract] filename=%s", path.name)
        if file_type == ".txt":
            text = path.read_text(encoding="utf-8", errors="ignore")
            logger.info("[RAG Extract] text_length=%s", len(text))
            logger.info("[RAG Extract] success=%s", str(bool(text.strip())).lower())
            return text

        if file_type == ".pdf":
            reader = self._pdf_reader(str(path))
            text = "\n".join((page.extract_text() or "") for page in reader.pages)
            logger.info("[RAG Extract] text_length=%s", len(text))
            logger.info("[RAG Extract] success=%s", str(bool(text.strip())).lower())
            return text

        if file_type == ".docx":
            doc = self._docx_document(str(path))
            text = "\n".join(paragraph.text for paragraph in doc.paragraphs)
            logger.info("[RAG Extract] text_length=%s", len(text))
            logger.info("[RAG Extract] success=%s", str(bool(text.strip())).lower())
            return text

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
        logger.info("[RAG Upload] document_id=%s", document_id)
        text = self.extract_text(file_path=file_path, file_type=file_type)
        normalized_text = " ".join(text.split())
        if len(normalized_text) < MIN_EXTRACTED_TEXT_LENGTH:
            detail = (
                "We couldn't extract enough readable text from this file. "
                "Scanned or image-based PDFs are not supported yet."
                if file_type == ".pdf"
                else "We couldn't extract enough readable text from this file to index it."
            )
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)
        chunks = self.chunk_text(text)
        if not chunks:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="We couldn't extract enough readable text from this file to index it.",
            )

        chunk_lengths = [len(chunk) for chunk in chunks]
        avg_chunk_length = sum(chunk_lengths) / len(chunk_lengths)
        logger.info("[RAG Chunk] document_id=%s", document_id)
        logger.info("[RAG Chunk] chunk_count=%s", len(chunks))
        logger.info("[RAG Chunk] avg_chunk_length=%.2f", avg_chunk_length)
        logger.info("[RAG Chunk] first_chunk_preview=%s", chunks[0][:CHUNK_PREVIEW_LENGTH])

        embeddings = self._embedder.encode(chunks).tolist()
        embedding_dimension = len(embeddings[0]) if embeddings else self._embedding_dimension
        logger.info("[RAG Embed] model=%s", self._embedding_model_name)
        logger.info("[RAG Embed] dimension=%s", embedding_dimension)
        logger.info("[RAG Embed] chunks_embedded=%s", len(embeddings))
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
        logger.info("[RAG Store] collection=%s", COLLECTION_NAME)
        logger.info("[RAG Store] stored_chunks=%s", len(chunks))
        logger.info("[RAG Store] user_id=%s", user_id)
        logger.info("[RAG Store] document_id=%s", document_id)
        return len(chunks)

    def delete_document_chunks(self, document_id: str, user_id: str) -> None:
        self._collection.delete(where={"$and": [{"document_id": document_id}, {"user_id": user_id}]})

    def _format_search_results(self, results: Dict[str, Any]) -> List[Dict[str, Any]]:
        documents = results.get("documents", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]
        distances = results.get("distances", [[]])[0]

        payload: List[Dict[str, Any]] = []
        for chunk_text, metadata, distance in zip(documents, metadatas, distances):
            similarity_score = _distance_to_similarity(distance)
            payload.append(
                {
                    "chunk_text": chunk_text,
                    "document_id": metadata.get("document_id"),
                    "similarity_score": similarity_score,
                }
            )
        return payload

    def _build_where_filter(self, user_id: str, document_ids: List[str] | None = None) -> Dict[str, Any]:
        if document_ids:
            return {
                "$and": [
                    {"user_id": user_id},
                    {"document_id": {"$in": document_ids}},
                ]
            }
        return {"user_id": user_id}

    def search(
        self,
        query: str,
        user_id: str,
        limit: int = DEFAULT_RAG_TOP_K,
        document_ids: List[str] | None = None,
    ) -> List[Dict[str, Any]]:
        # Retrieve the closest chunks for one user's documents only.
        query_embedding = self._embedder.encode([query])[0].tolist()
        results = self._collection.query(
            query_embeddings=[query_embedding],
            n_results=limit,
            where=self._build_where_filter(user_id=user_id, document_ids=document_ids),
            include=["documents", "metadatas", "distances"],
        )
        return self._format_search_results(results)

    def search_with_diagnostics(
        self,
        query: str,
        user_id: str,
        limit: int = DEFAULT_RAG_TOP_K,
        document_ids: List[str] | None = None,
    ) -> Dict[str, Any]:
        # Same search as above, but also return timings for debugging slow requests.
        embedding_started_at = perf_counter()
        query_embedding = self._embedder.encode([query])[0].tolist()
        embedding_ms = (perf_counter() - embedding_started_at) * 1000

        retrieval_started_at = perf_counter()
        results = self._collection.query(
            query_embeddings=[query_embedding],
            n_results=limit,
            where=self._build_where_filter(user_id=user_id, document_ids=document_ids),
            include=["documents", "metadatas", "distances"],
        )
        rag_ms = (perf_counter() - retrieval_started_at) * 1000
        formatted_results = self._format_search_results(results)
        logger.info("[RAG Retrieve] document_mode=true")
        logger.info("[RAG Retrieve] user_id=%s", user_id)
        logger.info("[RAG Retrieve] selected_document_ids=%s", document_ids or [])
        logger.info("[RAG Retrieve] query=%s", query)
        logger.info("[RAG Retrieve] top_k=%s", limit)
        logger.info("[RAG Retrieve] retrieved_count=%s", len(formatted_results))
        logger.info(
            "[RAG Retrieve] scores=%s",
            [round(float(item.get("similarity_score", 0.0)), 4) for item in formatted_results],
        )
        logger.info(
            "[RAG Retrieve] chunk_previews=%s",
            [str(item.get("chunk_text", ""))[:CHUNK_PREVIEW_LENGTH] for item in formatted_results],
        )

        return {
            "results": formatted_results,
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

from dataclasses import dataclass
from datetime import datetime
from typing import Any

from app.config import settings
from app.models import Memory
from app.services.rag import get_rag_service

MEMORY_COLLECTION_NAME = "dhiti_user_memories"
DEFAULT_MEMORY_LIMIT = 5
_memory_retrieval_service_instance: "MemoryRetrievalService | None" = None


@dataclass(frozen=True)
class RetrievedMemory:
    memory_id: str
    content: str
    memory_type: str
    importance_score: float
    similarity_score: float
    ranking_score: float


def _to_iso_string(value: Any) -> str:
    if isinstance(value, datetime):
        return value.isoformat()
    return str(value or "")


def _distance_to_similarity(distance: Any) -> float:
    return float(1.0 / (1.0 + float(distance)))


class MemoryRetrievalService:
    def __init__(self, embedder: Any | None = None, collection: Any | None = None) -> None:
        if embedder is not None and collection is not None:
            self._embedder = embedder
            self._collection = collection
            return

        # Reuse the same embedding model and Chroma client that RAG already created.
        rag_service = get_rag_service()
        self._embedder = rag_service._embedder
        self._collection = rag_service._client.get_or_create_collection(name=MEMORY_COLLECTION_NAME)

    def _embed_text(self, text: str) -> list[float]:
        embedding = self._embedder.encode([text])[0]
        if hasattr(embedding, "tolist"):
            return embedding.tolist()
        return list(embedding)

    def _metadata_for_memory(self, memory: Memory) -> dict:
        return {
            "memory_id": str(memory.id),
            "user_id": memory.user_id,
            "memory_type": memory.memory_type,
            "importance_score": float(memory.importance_score),
            "created_at": _to_iso_string(memory.created_at),
            "updated_at": _to_iso_string(memory.updated_at),
        }

    def upsert_memory(self, memory: Memory) -> None:
        # Store one vector per structured memory.
        memory_id = str(memory.id)
        metadata = self._metadata_for_memory(memory)
        print("Indexing memory:", memory_id)
        print("Indexed memory user_id:", metadata["user_id"])
        self._collection.upsert(
            ids=[memory_id],
            embeddings=[self._embed_text(memory.content)],
            documents=[memory.content],
            metadatas=[metadata],
        )
        print("Indexed memory:", memory_id)
        print("Embedding stored successfully")

    def delete_memory(self, memory_id: str, user_id: str | None = None) -> None:
        if user_id:
            self._collection.delete(ids=[memory_id], where={"user_id": user_id})
            return
        self._collection.delete(ids=[memory_id])

    async def sync_user_memories(self, user_id: str) -> None:
        # Make sure MongoDB memories and Chroma vectors stay in sync.
        memories = await Memory.find({"user_id": user_id, "key": {"$exists": False}}).to_list()
        print("Syncing user memories for user_id:", user_id)
        print("Mongo memory count for sync:", len(memories))
        if not memories:
            return

        indexed = self._collection.get(where={"user_id": user_id}, include=["metadatas"])
        print("Indexed memory metadata for user:", indexed)
        indexed_metadata = {
            str(memory_id): metadata or {}
            for memory_id, metadata in zip(indexed.get("ids", []), indexed.get("metadatas", []))
        }

        for memory in memories:
            memory_id = str(memory.id)
            metadata = indexed_metadata.get(memory_id)
            if metadata is None or metadata.get("updated_at") != _to_iso_string(memory.updated_at):
                print("Memory missing or stale in Chroma:", memory_id)
                self.upsert_memory(memory)

    async def retrieve_relevant_memories(
        self,
        user_id: str,
        query: str,
        limit: int = DEFAULT_MEMORY_LIMIT,
        min_similarity_score: float | None = None,
    ) -> list[RetrievedMemory]:
        normalized_query = " ".join(query.split())
        if not normalized_query:
            return []

        await self.sync_user_memories(user_id)
        threshold = settings.memory_min_similarity_score if min_similarity_score is None else min_similarity_score
        result_limit = max(limit * 4, limit)
        # Ask Chroma for extra candidates, then re-rank with similarity + importance.
        print("Memory retrieval query user_id:", user_id)
        print("Memory retrieval query:", normalized_query)
        print("Memory retrieval threshold:", threshold)
        results = self._collection.query(
            query_embeddings=[self._embed_text(normalized_query)],
            n_results=result_limit,
            where={"user_id": user_id},
            include=["documents", "metadatas", "distances"],
        )
        print("Raw retrieval results:", results)

        documents = results.get("documents", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]
        distances = results.get("distances", [[]])[0]
        ids = results.get("ids", [[]])[0]

        retrieved: list[RetrievedMemory] = []
        for memory_id, document, metadata, distance in zip(ids, documents, metadatas, distances):
            similarity_score = _distance_to_similarity(distance)
            print("Retrieval candidate memory_id:", memory_id)
            print("Retrieval candidate metadata:", metadata)
            print("Retrieval candidate document:", document)
            print("Retrieval candidate stored user_id:", (metadata or {}).get("user_id"))
            print("Similarity score:", similarity_score)
            if similarity_score < threshold:
                print("Memory filtered by threshold:", memory_id, similarity_score)
                continue
            importance_score = float((metadata or {}).get("importance_score", 0.0))
            ranking_score = similarity_score + importance_score
            print("Memory accepted:", memory_id, "ranking_score:", ranking_score)
            retrieved.append(
                RetrievedMemory(
                    memory_id=str((metadata or {}).get("memory_id") or memory_id),
                    content=str(document or ""),
                    memory_type=str((metadata or {}).get("memory_type") or "custom"),
                    importance_score=importance_score,
                    similarity_score=similarity_score,
                    ranking_score=ranking_score,
                )
            )

        retrieved.sort(key=lambda item: item.ranking_score, reverse=True)
        return retrieved[:limit]


def get_memory_retrieval_service() -> MemoryRetrievalService:
    global _memory_retrieval_service_instance
    if _memory_retrieval_service_instance is None:
        _memory_retrieval_service_instance = MemoryRetrievalService()
    return _memory_retrieval_service_instance


def sync_memory_embedding(memory: Memory) -> None:
    get_memory_retrieval_service().upsert_memory(memory)


def delete_memory_embedding(memory_id: str, user_id: str | None = None) -> None:
    get_memory_retrieval_service().delete_memory(memory_id=memory_id, user_id=user_id)


async def retrieve_relevant_memories(
    user_id: str,
    query: str,
    limit: int = DEFAULT_MEMORY_LIMIT,
) -> list[RetrievedMemory]:
    return await get_memory_retrieval_service().retrieve_relevant_memories(
        user_id=user_id,
        query=query,
        limit=limit,
    )

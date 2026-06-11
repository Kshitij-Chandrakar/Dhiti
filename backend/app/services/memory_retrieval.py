from dataclasses import dataclass
from datetime import datetime
import logging
from typing import Any

from app.config import settings
from app.models import Memory
from app.services.rag import get_rag_service

MEMORY_COLLECTION_NAME = "dhiti_user_memories"
DEFAULT_MEMORY_LIMIT = 5
_memory_retrieval_service_instance: "MemoryRetrievalService | None" = None
logger = logging.getLogger(__name__)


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


def _is_development_mode() -> bool:
    return str(settings.node_env).strip().lower() != "production"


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
        self._collection.upsert(
            ids=[memory_id],
            embeddings=[self._embed_text(memory.content)],
            documents=[memory.content],
            metadatas=[metadata],
        )
        if _is_development_mode():
            logger.info(
                "memory_indexed memory_id=%s user_id=%s memory_type=%s",
                memory_id,
                metadata["user_id"],
                metadata["memory_type"],
            )

    def delete_memory(self, memory_id: str, user_id: str | None = None) -> None:
        if user_id:
            self._collection.delete(ids=[memory_id], where={"user_id": user_id})
            return
        self._collection.delete(ids=[memory_id])

    async def sync_user_memories(self, user_id: str) -> None:
        # Make sure MongoDB memories and Chroma vectors stay in sync.
        memories = await Memory.find({"user_id": user_id, "key": {"$exists": False}}).to_list()
        if not memories:
            return

        indexed_memories = self._collection.get(
            where={"user_id": user_id},
            include=["metadatas"],
        )
        indexed_ids = indexed_memories.get("ids", [])
        indexed_metadatas = indexed_memories.get("metadatas", [])

        indexed_metadata: dict[str, dict[str, Any]] = {}
        # Build a quick lookup so we can compare MongoDB memories with Chroma vectors.
        for indexed_memory_id, indexed_metadata_item in zip(indexed_ids, indexed_metadatas):
            indexed_metadata[str(indexed_memory_id)] = indexed_metadata_item or {}

        if _is_development_mode():
            logger.info(
                "memory_sync user_id=%s mongo_count=%s indexed_count=%s",
                user_id,
                len(memories),
                len(indexed_metadata),
            )

        for memory in memories:
            memory_id = str(memory.id)
            metadata = indexed_metadata.get(memory_id)
            if metadata is None or metadata.get("updated_at") != _to_iso_string(memory.updated_at):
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
        if min_similarity_score is None:
            threshold = settings.memory_min_similarity_score
        else:
            threshold = min_similarity_score

        # Ask Chroma for more candidates than we finally need.
        # This gives us room to re-rank memories using both similarity and importance.
        result_limit = max(limit * 4, limit)
        query_results = self._collection.query(
            query_embeddings=[self._embed_text(normalized_query)],
            n_results=result_limit,
            where={"user_id": user_id},
            include=["documents", "metadatas", "distances"],
        )

        documents = query_results.get("documents", [[]])[0]
        metadatas = query_results.get("metadatas", [[]])[0]
        distances = query_results.get("distances", [[]])[0]
        ids = query_results.get("ids", [[]])[0]

        retrieved_memories: list[RetrievedMemory] = []
        for memory_id, document, metadata, distance in zip(ids, documents, metadatas, distances):
            similarity_score = _distance_to_similarity(distance)
            # Skip weak matches so unrelated memories do not get injected into the prompt.
            if similarity_score < threshold:
                continue

            memory_metadata = metadata or {}
            importance_score = float(memory_metadata.get("importance_score", 0.0))
            ranking_score = similarity_score + importance_score

            retrieved_memories.append(
                RetrievedMemory(
                    memory_id=str(memory_metadata.get("memory_id") or memory_id),
                    content=str(document or ""),
                    memory_type=str(memory_metadata.get("memory_type") or "custom"),
                    importance_score=importance_score,
                    similarity_score=similarity_score,
                    ranking_score=ranking_score,
                )
            )

        retrieved_memories.sort(key=lambda item: item.ranking_score, reverse=True)
        final_results = retrieved_memories[:limit]
        if _is_development_mode():
            categories = ",".join(sorted({item.memory_type for item in final_results})) or "none"
            logger.info(
                "memory_retrieval user_id=%s candidate_count=%s returned_count=%s categories=%s threshold=%s",
                user_id,
                len(ids),
                len(final_results),
                categories,
                threshold,
            )
        return final_results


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

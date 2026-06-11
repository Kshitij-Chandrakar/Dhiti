# Database Design

## Overview

Dhiti uses MongoDB for application records and ChromaDB for vector retrieval. MongoDB stores the canonical user, chat, memory, and document metadata. ChromaDB stores embeddings for document chunks and user memories.

## Primary Models

## User

- Collection: `users`
- Purpose: Stores account and role information
- Core fields:
  - `username`
  - `email`
  - `password_hash`
  - `refresh_token_hash`
  - `role`
  - `is_active`
  - `created_at`
  - `updated_at`

## Conversation

- Collection: `conversations`
- Purpose: Stores top-level chat threads for a user
- Core fields:
  - `user_id`
  - `title`
  - `document_mode`
  - `created_at`
  - `updated_at`

## Message

- Collection: `messages`
- Purpose: Stores individual user and assistant messages
- Core fields:
  - `conversation_id`
  - `user_id`
  - `role`
  - `content`
  - `emotion`
  - `timestamp`

## Memory

- Collection: `memories`
- Purpose: Stores structured long-term user memory
- Core fields:
  - `user_id`
  - `content`
  - `memory_type`
  - `importance_score`
  - `source_conversation_id`
  - `created_at`
  - `updated_at`

## DocumentRecord

- Collection: `documents`
- Purpose: Stores metadata for uploaded files
- Core fields:
  - `user_id`
  - `filename`
  - `original_filename`
  - `file_type`
  - `file_size`
  - `storage_path`
  - `upload_date`
  - `updated_at`

## Record Relationships

## User ownership

- `Conversation.user_id` links a conversation to a specific user
- `Message.user_id` ensures message history remains user-scoped
- `Memory.user_id` isolates long-term memory by user
- `DocumentRecord.user_id` scopes uploads and retrieval to the owner

## Conversation to message linkage

- `Message.conversation_id` links each message to one conversation
- Message history is retrieved by conversation ID and sorted by timestamp
- Deleting a conversation deletes its stored messages first

## Memory linkage

- `Memory.source_conversation_id` optionally links a stored memory back to the conversation where it was extracted
- Memory retrieval combines vector similarity with the stored importance score

## Document metadata and file storage

- MongoDB stores document metadata only
- Actual file bytes are stored under `backend/uploads/`
- `storage_path` points to the saved runtime file location
- Deleting a document deletes both the file and its vector chunks

## Vector Storage Design

Dhiti uses ChromaDB for two separate vector use cases.

## Document RAG vectors

- Persisted under `backend/chroma_db/`
- Collection name: `dhiti_document_chunks`
- Each indexed chunk stores:
  - `document_id`
  - `user_id`
  - `chunk_index`
  - chunk sizing metadata
- Search is filtered by `user_id` and optionally by selected `document_id` values

## Memory vectors

- Stored in a separate Chroma collection
- Collection name: `dhiti_user_memories`
- Each memory vector stores:
  - `memory_id`
  - `user_id`
  - `memory_type`
  - `importance_score`
  - timestamps
- Retrieval uses similarity thresholding plus importance-aware reranking

## Notes on Runtime Data

- `backend/uploads/` is runtime storage and should not be committed
- `backend/chroma_db/` is runtime vector persistence and should not be committed
- Local database, uploads, and vector state are environment-specific artifacts

## Current Design Tradeoffs

- IDs are stored as strings across related records rather than direct ODM relationship fields
- MongoDB is the source of truth, while ChromaDB acts as a retrieval layer
- Emotion classification is stored on messages for conversational context but remains lightweight

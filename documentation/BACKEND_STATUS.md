# Backend Status

## Overview

Dhiti uses a FastAPI backend with Beanie ODM on top of MongoDB. The backend currently supports authentication, user-scoped conversations, AI chat through Ollama, memory storage and retrieval, document upload, RAG search, and basic admin monitoring.

## Implemented Services

- FastAPI application bootstrap in `backend/app/main.py`
- MongoDB connection and Beanie document initialization in `backend/app/db.py`
- Authentication with password hashing, JWT access tokens, refresh tokens, and admin role checks
- Conversation and message persistence
- Ollama integration through the Ollama chat and generate APIs
- Structured memory extraction, storage, migration repair, and retrieval
- Lightweight emotion detection for response-style adjustment
- Document upload and storage for PDF, DOCX, and TXT files
- RAG indexing and retrieval using ChromaDB plus sentence-transformer embeddings
- Admin counts, user management, dashboard summary, and system-status checks

## Data Layer

- MongoDB stores `User`, `Conversation`, `Message`, `Memory`, and `DocumentRecord`
- ChromaDB stores:
  - document chunk embeddings for RAG
  - memory embeddings for long-term recall
- Uploaded files are stored locally under `backend/uploads/`

## Chat Capability Status

- Normal authenticated chat: implemented
- Conversation history per user: implemented
- Conversation-specific document mode toggle: implemented
- Ollama structured chat-message prompting: implemented
- Prompt leakage refusal behavior: implemented
- Real-time internet fallback refusal behavior: implemented
- Natural response style tuning: implemented
- Memory-based personal fact recall: implemented at MVP level
- Project/problem memory extraction: present in memory extraction rules
- Emotion-aware response support: implemented with rule-based detection
- Short emotional shortcut responses: implemented for selected cases

## RAG and Document Capability Status

- File upload for `.pdf`, `.docx`, `.txt`: implemented
- Local upload persistence: implemented
- Text extraction for TXT, DOCX, and text-based PDFs: implemented
- Chunking and embedding: implemented
- Chroma persistence: implemented
- User-scoped retrieval: implemented
- Multi-document selection support in chat payloads: implemented

## Admin Capability Status

- Admin role guard: implemented
- User list: implemented
- Enable/disable user: implemented
- Delete non-admin user: implemented
- Summary metrics: implemented
- Recent users list: implemented
- System status checks for MongoDB, authentication, memory, and RAG: implemented

## Test Coverage Snapshot

- Backend test suite exists in `backend/tests/`
- Current test coverage areas include:
  - auth and error flows
  - admin APIs and dashboard endpoints
  - chat completion behavior
  - prompt injection refusal
  - document mode and RAG thresholds
  - memory extraction and retrieval
  - emotion service behavior
  - RBAC foundation
- Test count observed during repository audit: 22 test files

## Known Backend Limitations

- Emotion detection is heuristic and rule-based, not ML-based
- Voice interaction is not complete in the backend
- Speech-to-text is planned, not implemented
- Text-to-speech is planned, not implemented
- Multilingual support is planned, not implemented
- Local LLM quality and latency depend on machine hardware and model availability
- PDF support depends on extractable text; scanned/image-only PDFs are not supported yet
- Runtime upload and vector data should not be committed to version control

## Validation Status

- `python -m compileall app`: passed on June 11, 2026
- `pytest tests`: passed on June 11, 2026 with `167 passed, 8 skipped`

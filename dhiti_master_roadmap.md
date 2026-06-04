# DHITI AI ASSISTANT - MASTER PROJECT ROADMAP

Last Updated: 2026-06-04

---

# Project Goal

Dhiti is a document-aware AI assistant that lets authenticated users upload documents, create conversations, ask questions, and receive responses grounded in uploaded content when Document Mode is enabled.

Current implementation combines:

- FastAPI backend
- MongoDB + Beanie ODM
- ChromaDB vector storage
- Ollama local LLM integration
- React + Vite + Tailwind frontend

---

# Approved Technology Stack

## Backend

- Python 3.11+
- FastAPI
- Uvicorn
- Pydantic / pydantic-settings

## Data Layer

- MongoDB
- Beanie ODM
- Motor

## RAG

- ChromaDB persistent local storage
- sentence-transformers (`all-MiniLM-L6-v2`)
- PyPDF2
- python-docx

## LLM

- Ollama API
- Current configured model: `qwen2.5:1.5b`
- Streaming Ollama response parsing
- Keep-alive enabled for lower repeat latency

## Authentication and Security

- JWT access/refresh auth
- Passlib Argon2 hashing
- Role-based access control (`user`, `admin`)

## Frontend

- React 19
- Vite
- Tailwind CSS
- React Router
- Axios
- Framer Motion

---

# Current Architecture

User -> React frontend -> FastAPI backend -> Auth/RBAC layer -> Conversations + Chat + Documents + RAG + Admin layers -> MongoDB/ChromaDB/Ollama

Important current behavior:

- Uploaded documents are indexed into ChromaDB during upload.
- Chat completion persists user and assistant messages.
- RAG retrieval is used by chat completion only when the conversation `document_mode` flag is enabled.
- The frontend exposes a Document Mode toggle per conversation.

---

# Completed Phases

## Phase 1 - Authentication

Status: COMPLETE

- Register/login/me/refresh/logout
- JWT access + refresh token flow
- Password hashing + refresh token hashing
- Password max-byte guard for Argon2 compatibility
- Frontend login/register flows connected to backend auth

## Phase 2 - Core Database and Auth Plumbing

Status: COMPLETE

- MongoDB + Beanie setup
- User model
- Protected route foundation on frontend

## Phase 3 - Conversations and Messages

Status: COMPLETE

- Create/list/get/delete conversations
- Store and retrieve messages
- Ownership validation and cascade message deletion
- Response naming standardized (`conversation_id`, `message_id`)
- Conversation `document_mode` flag added
- `PATCH /api/v1/conversations/{conversation_id}/document-mode`

## Phase 4 - Memory System

Status: IMPLEMENTED

- Memory CRUD endpoints
- JWT protection and ownership checks
- Chat completion loads known user facts
- Basic name memory shortcut can answer "what is my name" style prompts from stored memory

## Phase 5 - Document Management

Status: COMPLETE

- Upload/list/get metadata/download/delete documents
- Local disk storage under `backend/uploads/`
- File type allowlist (`.pdf`, `.docx`, `.txt`)
- Upload size cap (`MAX_FILE_SIZE_MB`, default 10 MB)
- Document delete also removes associated RAG chunks
- Frontend document library supports list/upload/delete/refresh

## Phase 6 - RAG Foundation

Status: COMPLETE

- Text extraction for PDF/DOCX/TXT
- Chunking (`500` / overlap `50`)
- Embeddings with `all-MiniLM-L6-v2`
- Persistent ChromaDB indexing
- User-scoped retrieval endpoint (`POST /api/v1/rag/search`)
- RAG service now uses startup initialization with lazy fallback via `get_rag_service()`

## Phase 7A - Basic Ollama Integration

Status: COMPLETE

- `POST /api/v1/chat/ollama-test`
- Timeout and service/model error handling (`503`)
- Current Ollama service points to `qwen2.5:1.5b`

## Phase 7B - Conversation History Integration

Status: COMPLETE

- `POST /api/v1/chat/complete`
- Loads conversation history and persists user + assistant messages

## Phase 7C - RAG Context Injection

Status: COMPLETE

- Retrieves top chunks when Document Mode is enabled
- Injects retrieved context into completion prompt
- Keeps general chat path available when Document Mode is off

## Phase 7D - Message Persistence and Conversation Metadata

Status: COMPLETE

- Conversation timestamp updates
- User and assistant messages persisted per completion call
- First-message title generation/fallback path present in chat router

## Phase 7E - Chat Hardening

Status: COMPLETE

- `MAX_MESSAGE_LENGTH=4000`
- `MAX_HISTORY_MESSAGES=20`
- `CHAT_RATE_LIMIT_PER_MINUTE=20`
- `RAG_MIN_SIMILARITY_SCORE=0.6`
- Retrieved-context warning block in prompt
- Case-insensitive line-level sanitization for common prompt-injection patterns

## Phase 7F.1 - RBAC Foundation

Status: COMPLETE

- User role support (`user` / `admin`, default `user`)
- Role claim included in JWT generation
- `require_admin()` dependency added (`403` for non-admin)

## Phase 7F.2 - Admin APIs

Status: COMPLETE

Admin base: `/api/v1/admin` (admin-only)

- `GET /stats`
- `GET /users`
- `PATCH /users/{user_id}/disable`
- `PATCH /users/{user_id}/enable`
- `DELETE /users/{user_id}`

Protections:

- Non-admin requests rejected (`403`)
- Admin account deletion blocked (`403`)
- `/admin/users` returns only `user_id`, `email`, `role`, `is_active`
- `/admin/users` uses projected raw query (`User.get_pymongo_collection()`) to tolerate legacy malformed user docs

## Phase 7F.3 - Admin Dashboard Backend Support

Status: COMPLETE

Admin dashboard base: `/api/v1/admin/dashboard` (admin-only)

- `GET /summary`
- `GET /recent-users?limit=...`
- Summary includes user, active user, disabled user, conversation, message, and document counts
- Recent users endpoint uses projected raw query and role/date normalization for legacy tolerance

## Phase 8.1 - Public Landing and Auth UI

Status: COMPLETE

- React/Vite/Tailwind frontend scaffold
- Public landing page with Dhiti brand, product mockup, feature sections, demo section, and CTA
- Login, register, and forgot-password screens
- Auth layout assets and brand components
- Auth context stores access token, refresh token, and user data in local storage
- Auth bootstrap calls `/auth/me` and clears invalid local sessions

## Phase 8.2 - Authenticated App Workspace

Status: IMPLEMENTED

- Protected app shell
- Sidebar with conversation loading, new chat, select, delete, and logout
- Mobile sidebar drawer
- Chat page connected to conversation detail and `/chat/complete`
- Optimistic user message while completion is running
- Typing indicator and auto-scroll behavior
- Suggested prompt actions
- Document Mode toggle wired to backend
- Documents page connected to upload/list/delete
- Settings page placeholder keeps navigation complete
- Frontend production build passes

---

# Security Features Completed

- JWT auth + refresh token storage/rotation
- Role-based access control
- User ownership validation on scoped resources
- Upload file type + empty-file + max-size enforcement
- Chat message length limit
- Chat history window limit
- Per-user chat rate limiting
- Retrieval threshold filtering
- Prompt-injection sanitization for retrieved context
- CORS via explicit allowed origins
- Sanitized global 500 handler
- Admin list endpoints avoid full hydration of potentially malformed legacy user docs

---

# Testing and Verification Status

Latest verification run: 2026-06-04

- Backend: `python -m pytest -q backend\tests -rs`
- Result: `15 passed, 8 skipped, 21 failed`
- Frontend build: `npm run build`
- Result: passed
- Frontend lint: `npm run lint`
- Result: failed with 6 ESLint errors

Current backend test failures are mostly test drift:

- Chat/document tests still monkeypatch `RAGService`, but routers now use `get_rag_service()`.
- RBAC foundation tests still instantiate Beanie `User` without initialized Beanie collection context.
- Phase 3 integration tests still skip because local MongoDB is unavailable at `localhost:27017`.

Current frontend lint failures are rule/composition issues, not build blockers:

- `react-hooks/set-state-in-effect` in `AppShell`, `ChatPage`, and `DocumentsPage`
- `react-refresh/only-export-components` in `AuthContext.jsx`

---

# Current Completion Snapshot

- Backend core: Complete through Phase 7F.3
- Backend hardening: Complete through Phase 7E.5 + admin/RBAC hardening
- Frontend: Implemented through Phase 8.2 workspace MVP
- Frontend verification: production build passes; lint needs cleanup
- Runtime/e2e confidence: still needs a fully provisioned MongoDB + Ollama validation pass

---

# Remaining Work

## Backend

- Update stale tests for `get_rag_service()` based RAG wiring.
- Fix Beanie model test setup for direct `User` instantiation.
- Run full backend suite with MongoDB available.
- Run live chat/RAG validation with Ollama and indexed documents.
- Consider moving noisy `print()` diagnostics to structured logging before production hardening.

## Frontend

- Resolve current ESLint failures.
- Add frontend tests for auth, protected routes, chat, documents, and sidebar flows.
- Decide whether to implement an admin dashboard frontend view for the new backend dashboard endpoints.
- Replace placeholder settings with real account/preferences controls.
- Add explicit token refresh handling in the Axios client if required by product behavior.

## Integration

- End-to-end flow: register/login -> upload document -> enable Document Mode -> ask grounded question -> see persisted conversation.
- Validate deployment environment variables for backend and frontend.
- Confirm CORS and `VITE_API_BASE_URL` values in target environments.

## Avatar Layer / Future UX

Status: NOT STARTED

- Avatar UI
- Typing/response animations beyond current chat indicator
- Voice input/output

---

# Explicitly Deferred Features

Not part of MVP unless roadmap is changed:

- Emotion detection beyond the current neutral message field
- Full personality layer
- Voice input/output
- WebSocket streaming
- Multi-agent workflows
- Model fine-tuning/custom training

---

# Next Approved Execution Order

1. Fix stale backend tests around `get_rag_service()` and Beanie model setup.
2. Fix frontend ESLint issues.
3. Re-run backend pytest and frontend lint/build.
4. Run full live validation with MongoDB and Ollama available.
5. Build admin dashboard frontend or replace settings placeholder, depending on product priority.

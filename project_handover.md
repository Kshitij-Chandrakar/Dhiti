# PROJECT_HANDOVER.md

# Dhiti AI Chatbot - Project Handover

Last Updated: 2026-06-04

## Project Overview

Project Name: Dhiti AI Chatbot  
Architecture: FastAPI + MongoDB + Beanie ODM + ChromaDB + Ollama + React/Vite/Tailwind  
Current Focus: Backend is complete through admin dashboard support; frontend workspace MVP is implemented; current priority is test/lint cleanup and full live validation.

---

## Technology Stack

### Backend

- FastAPI
- Beanie ODM
- MongoDB
- JWT Authentication
- Passlib + Argon2
- Python 3.11+

### RAG Foundation

- ChromaDB persistent local storage
- sentence-transformers (`all-MiniLM-L6-v2`)
- PyPDF2
- python-docx

### LLM Integration

- Ollama API (`http://localhost:11434/api/generate`)
- Current model: `qwen2.5:1.5b`
- Streaming response parsing
- `keep_alive=30m`
- `num_predict=128`

### Frontend

- React 19
- Vite
- Tailwind CSS
- React Router
- Axios
- Framer Motion

---

## Completed Backend Phases

## Phase 1 - Authentication and User Management (Complete)

### Endpoints

- POST `/api/v1/auth/register`
- POST `/api/v1/auth/login` (`application/x-www-form-urlencoded`)
- GET `/api/v1/auth/me`
- POST `/api/v1/auth/refresh`
- POST `/api/v1/auth/logout`

### Implemented

- JWT access and refresh tokens
- Refresh token rotation and hashing
- Duplicate email and username protection
- Password hashing using Argon2 via Passlib
- Password length guard (max 72 UTF-8 bytes)
- Access/refresh token payloads include role

---

## Phase 2 - Core Database Setup (Complete)

### Collections

- `users`
- `conversations`
- `messages`
- `memories`
- `documents`

---

## Phase 3 - Conversations and Messages (Complete)

### Endpoints

- POST `/api/v1/conversations`
- GET `/api/v1/conversations`
- GET `/api/v1/conversations/{conversation_id}`
- PATCH `/api/v1/conversations/{conversation_id}/document-mode`
- DELETE `/api/v1/conversations/{conversation_id}`
- POST `/api/v1/chat/message`
- GET `/api/v1/chat/messages/{conversation_id}`

### Implemented

- JWT protection
- Ownership validation
- Conversation detail includes messages
- Message responses expose `message_id`
- Conversation responses expose `conversation_id`
- Delete conversation cascades message deletion
- Per-conversation `document_mode` flag

---

## Phase 4 - Memory System (Implemented)

### Endpoints

- POST `/api/v1/memory`
- GET `/api/v1/memory`
- GET `/api/v1/memory/{memory_id}`
- DELETE `/api/v1/memory/{memory_id}`

### Implemented

- JWT protected memory CRUD
- Ownership validation
- Chat completion loads known user facts
- Basic user-name extraction/upsert and name recall shortcut in chat completion

---

## Phase 5 - Document Management (Complete)

### Endpoints

- POST `/api/v1/documents/upload`
- GET `/api/v1/documents`
- GET `/api/v1/documents/{document_id}`
- GET `/api/v1/documents/{document_id}/download`
- DELETE `/api/v1/documents/{document_id}`

### Implemented

- Local disk storage under `backend/uploads/`
- Allowed file types: `.pdf`, `.docx`, `.txt`
- Unique stored filenames
- JWT protection + ownership validation
- File + metadata deletion
- RAG chunk deletion when documents are deleted
- Upload size protection via `MAX_FILE_SIZE_MB`

---

## Phase 6 - RAG Foundation (Complete)

### Implemented Flow

On document upload:

1. Extract text (`.pdf`, `.docx`, `.txt`)
2. Chunk text (`chunk_size=500`, `chunk_overlap=50`)
3. Generate embeddings with `all-MiniLM-L6-v2`
4. Store vectors in persistent ChromaDB

### ChromaDB

- Persist directory: `backend/chroma_db/`
- Collection name: `dhiti_document_chunks`
- Metadata includes `document_id`, `user_id`, chunk index, chunk size, and overlap

### Retrieval Endpoint

- POST `/api/v1/rag/search`

Request body:

```json
{
  "query": "...",
  "top_k": 5
}
```

### Current RAG Service Wiring

- Startup calls `init_rag_service()`.
- Routers use `get_rag_service()`.
- Lazy initialization remains as fallback if startup did not initialize the service.

---

## Phase 7 - Chat and Ollama (Complete)

### Endpoints

- POST `/api/v1/chat/ollama-test`
- POST `/api/v1/chat/complete`

### Implemented

- Ollama generate API integration
- Timeout, unavailable service, and missing model handling
- Conversation ownership validation
- Recent message history loading
- Prompt assembly with system instructions, memory facts, history, retrieved context, and current user message
- User and assistant message persistence
- Conversation timestamp updates
- First-message title generation/fallback
- RAG retrieval only when conversation Document Mode is enabled

### Hardening

- `MAX_MESSAGE_LENGTH=4000`
- `MAX_HISTORY_MESSAGES=20`
- `CHAT_RATE_LIMIT_PER_MINUTE=20`
- `RAG_MIN_SIMILARITY_SCORE=0.6`
- Retrieved-context prompt warning
- Case-insensitive line-level prompt-injection sanitization

---

## Phase 7F - RBAC, Admin APIs, and Admin Dashboard Backend (Complete)

### 7F.1 RBAC Foundation

- `User.role` supports `user | admin` (default `user`)
- Role included in JWT payloads
- Reusable `require_admin()` dependency returns `403` for non-admin users

### 7F.2 Admin APIs

Base router: `/api/v1/admin` (admin-only)

- GET `/api/v1/admin/stats`
- GET `/api/v1/admin/users`
- PATCH `/api/v1/admin/users/{user_id}/disable`
- PATCH `/api/v1/admin/users/{user_id}/enable`
- DELETE `/api/v1/admin/users/{user_id}`

Admin protections:

- Non-admin access blocked with `403`
- Admin account deletion blocked with `403`
- Users listing uses projected raw collection reads via `User.get_pymongo_collection()`
- Users listing returns only `user_id`, `email`, `role`, `is_active`

### 7F.3 Admin Dashboard Backend Support

Base router: `/api/v1/admin/dashboard` (admin-only)

- GET `/api/v1/admin/dashboard/summary`
- GET `/api/v1/admin/dashboard/recent-users?limit=10`

Implemented:

- Summary counts for total users, active users, disabled users, conversations, messages, and documents
- Recent-users listing with limit validation (`1..50`)
- Role normalization and created-at normalization for legacy data tolerance

---

## Completed Frontend Work

## Phase 8.1 - Landing and Auth UI (Complete)

- Vite React frontend scaffold
- Tailwind CSS setup
- Landing page with Dhiti brand, feature cards, how-it-works, demo, CTA, and visual assets
- Login page
- Register page
- Forgot-password placeholder page
- Shared auth layout assets
- Brand mark component

## Phase 8.2 - Protected Workspace MVP (Implemented)

- React Router route map:
  - `/`
  - `/login`
  - `/register`
  - `/forgot-password`
  - `/app`
  - `/documents`
  - `/settings`
- `AuthProvider` with local storage session persistence
- Axios client with bearer token interceptor
- Protected route guard with session bootstrap from `/auth/me`
- Workspace shell with desktop sidebar and mobile drawer
- Conversation list, create, select, delete, and logout flows
- Chat page loads conversation detail and calls `/chat/complete`
- Optimistic user message, typing indicator, auto-scroll, errors, and suggested prompts
- Document Mode toggle connected to `PATCH /conversations/{id}/document-mode`
- Documents page list/upload/delete/refresh connected to backend
- Settings page placeholder

---

## Cross-Cutting Backend Updates

### CORS

- Configurable CORS setting: `CORS_ALLOWED_ORIGINS`
- Default value: `http://localhost:5173`
- Middleware allows credentials, all methods, and all headers

### Global Error Handling

- Global exception handler returns sanitized 500 response payload

### Diagnostics

- Chat completion prints timing diagnostics for conversation load, history load, RAG, memory, prompt build, Ollama, MongoDB writes, and response serialization.
- Before production hardening, convert noisy `print()` diagnostics to structured logging.

---

## Current API Surface

### Auth

- `/api/v1/auth/*`

### Conversations

- `/api/v1/conversations/*`

### Chat

- `/api/v1/chat/message`
- `/api/v1/chat/messages/{conversation_id}`
- `/api/v1/chat/ollama-test`
- `/api/v1/chat/complete`

### Memory

- `/api/v1/memory/*`

### Documents

- `/api/v1/documents/*`

### RAG

- `/api/v1/rag/search`

### Admin

- `/api/v1/admin/*`
- `/api/v1/admin/dashboard/*`

### Health

- `GET /api/v1/health`

---

## Test Files

Location: `backend/tests/`

- `test_auth_and_errors.py`
- `test_phase3_conversations_chat.py`
- `test_documents_upload_size_limit.py`
- `test_chat_complete_message_length.py`
- `test_chat_complete_history_window.py`
- `test_chat_complete_rate_limit.py`
- `test_chat_complete_rag_threshold.py`
- `test_chat_complete_prompt_injection.py`
- `test_rbac_foundation.py`
- `test_admin_api.py`
- `test_admin_dashboard_summary.py`
- `test_admin_dashboard_recent_users.py`

Latest verification: 2026-06-04

- Backend command: `python -m pytest -q backend\tests -rs`
- Backend result: `15 passed, 8 skipped, 21 failed`
- Frontend command: `npm run build`
- Frontend result: passed
- Frontend command: `npm run lint`
- Frontend result: failed with 6 ESLint errors

Known test drift:

- Chat/document tests monkeypatch `RAGService`, but current routers import and call `get_rag_service()`.
- RBAC tests instantiate Beanie `User` without initialized Beanie collection settings.
- Phase 3 integration tests skip when MongoDB is unavailable at `localhost:27017`.

---

## Environment Variables

Backend:

- `NODE_ENV`
- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`
- `JWT_ALGORITHM`
- `JWT_ACCESS_TOKEN_EXPIRE_MINUTES`
- `JWT_REFRESH_TOKEN_EXPIRE_DAYS`
- `MAX_FILE_SIZE_MB`
- `MAX_MESSAGE_LENGTH`
- `MAX_HISTORY_MESSAGES`
- `CHAT_RATE_LIMIT_PER_MINUTE`
- `RAG_MIN_SIMILARITY_SCORE`
- `CORS_ALLOWED_ORIGINS`
- `CLIENT_URL`

Frontend:

- `VITE_API_BASE_URL` (defaults in code to `http://localhost:8000/api/v1`)

---

## Current Project Status

| Module | Status |
| --- | --- |
| Authentication | Complete |
| JWT Security | Complete |
| RBAC Foundation | Complete |
| Admin APIs | Complete |
| Admin Dashboard Backend | Complete |
| Conversations | Complete |
| Document Mode | Complete |
| Messages | Complete |
| Ollama Chat Integration | Complete |
| Memory System | Implemented |
| Document Upload/Management | Complete |
| Upload Size Enforcement | Complete |
| RAG Foundation | Complete |
| RAG Prompt Hardening | Complete |
| CORS Configuration | Complete |
| Landing Page | Complete |
| Auth Frontend | Complete |
| Protected Workspace Shell | Implemented |
| Chat Frontend | Implemented |
| Documents Frontend | Implemented |
| Settings Frontend | Placeholder |
| Admin Dashboard Frontend | Not Started |

---

## Next Immediate Tasks

1. Update backend tests for current `get_rag_service()` wiring.
2. Fix Beanie setup in RBAC model tests.
3. Resolve frontend ESLint failures.
4. Re-run backend pytest, frontend lint, and frontend build.
5. Run a full live flow with MongoDB and Ollama available:
   register/login -> upload document -> enable Document Mode -> chat -> verify persisted conversation/messages.
6. Choose the next product phase: admin dashboard frontend, settings/account controls, or deeper e2e test coverage.

---

## Instructions for New Codex Session

```text
Continue Dhiti project.

Read PROJECT_HANDOVER.md first.

Architecture is fixed:
- FastAPI
- MongoDB + Beanie
- ChromaDB for RAG
- Ollama for local LLM
- React/Vite/Tailwind frontend

Do NOT redesign architecture.
Do NOT switch databases.

Current completed state:
- Backend complete through Phase 7F.3
- Admin APIs and admin dashboard backend implemented with RBAC
- Prompt hardening and retrieval filtering completed
- RAG service now uses init_rag_service()/get_rag_service()
- Frontend landing/auth/workspace/chat/documents implemented
- Settings is currently a placeholder
- Admin dashboard frontend is not started

Important implementation details:
- GET /api/v1/admin/users must use projection-based raw collection reads
  (User.get_pymongo_collection()) to tolerate legacy malformed user records.
- GET /api/v1/admin/dashboard/recent-users follows the same projection-first pattern.
- Chat completion uses RAG only when conversation.document_mode is true.
- Current Ollama model is qwen2.5:1.5b.

Current verification gaps:
- Backend pytest currently has stale test failures around RAGService monkeypatching.
- RBAC foundation tests need Beanie initialization/test-object adjustment.
- Frontend build passes, but lint currently fails on React ESLint rules.
- Full live MongoDB + Ollama validation is still needed.
```

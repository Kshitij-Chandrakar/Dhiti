# Dhiti Backend Status

Last Updated: 2026-05-31

## Current Stage

Backend implementation is complete through **Phase 7F.2** (Admin APIs). Core backend modules are in place: auth, conversations, chat, memory, documents, RAG, Ollama integration, and admin RBAC routes.

## Completed Phases

- Phase 1: Authentication and user management
- Phase 2: Core database setup (Beanie + MongoDB)
- Phase 3: Conversations and messages
- Phase 4: Memory CRUD layer
- Phase 5: Document management (upload/list/metadata/download/delete)
- Phase 6: RAG foundation (extract, chunk, embed, index, retrieve)
- Phase 7A: Basic Ollama integration
- Phase 7B: Conversation-history-aware chat
- Phase 7C: RAG context injection into chat prompts
- Phase 7E.1: Max prompt/message length protection
- Phase 7E.2: Conversation history windowing
- Phase 7E.3: Per-user rate limiting for chat completion
- Phase 7E.4: Retrieval similarity threshold filtering
- Phase 7E.5: Prompt-injection sanitization for retrieved context
- Phase 7F.1: RBAC foundation (`user` / `admin`, `require_admin`)
- Phase 7F.2: Admin APIs (`/api/v1/admin/*`)

## Active API Surface

- Auth: `/api/v1/auth/*`
- Conversations: `/api/v1/conversations/*`
- Chat:
  - `POST /api/v1/chat/message`
  - `GET /api/v1/chat/messages/{conversation_id}`
  - `POST /api/v1/chat/ollama-test`
  - `POST /api/v1/chat/complete`
- Memory: `/api/v1/memory/*`
- Documents: `/api/v1/documents/*`
- RAG: `POST /api/v1/rag/search`
- Admin:
  - `GET /api/v1/admin/stats`
  - `GET /api/v1/admin/users`
  - `PATCH /api/v1/admin/users/{user_id}/disable`
  - `PATCH /api/v1/admin/users/{user_id}/enable`
  - `DELETE /api/v1/admin/users/{user_id}`
- Health: `GET /api/v1/health`

## Security and Hardening Completed

- JWT access + refresh token flow
- Role claim in JWT (`user` / `admin`)
- Admin-only dependency (`require_admin`) with `403` for non-admin
- Ownership checks on user-scoped resources
- Upload allowlist (`.pdf`, `.docx`, `.txt`)
- Empty-file rejection and max file size enforcement (`MAX_FILE_SIZE_MB`)
- Chat message max length (`MAX_MESSAGE_LENGTH`)
- History window limit (`MAX_HISTORY_MESSAGES`)
- Per-user chat rate limiting (`CHAT_RATE_LIMIT_PER_MINUTE`)
- RAG chunk similarity filtering (`RAG_MIN_SIMILARITY_SCORE`)
- Prompt-injection line sanitization for retrieved context
- CORS configured through `CORS_ALLOWED_ORIGINS`
- Global sanitized 500 response handler

## Admin Users Endpoint Note

`GET /api/v1/admin/users` uses projected raw collection reads (via `User.get_pymongo_collection()`) and does **not** hydrate full `User` documents. This prevents failures from legacy malformed records (for example missing `password_hash`) and ensures only these fields are returned:

- `user_id`
- `email`
- `role`
- `is_active`

## Test Coverage and Verification

Test suites currently in `backend/tests/`:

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

Verification done during recent phases:

- Compile checks for updated modules completed successfully.
- Targeted test suites were added/updated for each hardening phase.
- In this execution environment, runtime `pytest` commands require `pytest` installation before execution.

## Immediate Remaining Work

- Expand integration test execution in a fully provisioned test environment.
- Frontend implementation (Phase 8 onward).
- Non-MVP/future enhancements (avatar layer, advanced memory intelligence, additional security hardening).

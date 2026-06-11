# API Specification

Dhiti exposes a FastAPI backend under `/api/v1`. Unless noted otherwise, JSON responses use standard HTTP status codes and authenticated routes require a bearer JWT access token.

## Health

### `GET /`
- Purpose: Basic backend root check.
- Authentication: No.
- Request body: None.
- Response summary: Plain text message indicating the backend is running.

### `GET /api/v1/health`
- Purpose: Lightweight health endpoint for backend availability.
- Authentication: No.
- Request body: None.
- Response summary: `{ "success": true, "message": "Backend is running" }`

## Authentication Routes

### `POST /api/v1/auth/register`
- Purpose: Register a new user account.
- Authentication: No.
- Request body:
```json
{
  "username": "jane_doe",
  "email": "jane@example.com",
  "password": "strong-password"
}
```
- Response summary: Created user profile with `id`, `username`, `email`, and `role`.

### `POST /api/v1/auth/login`
- Purpose: Authenticate a user and issue access and refresh tokens.
- Authentication: No.
- Request body: OAuth2 form data with `username` field carrying the email and `password`.
- Response summary: Access token, refresh token, token type, and user profile.

### `POST /api/v1/auth/refresh`
- Purpose: Exchange a valid refresh token for a new token pair.
- Authentication: No.
- Request body:
```json
{
  "refresh_token": "..."
}
```
- Response summary: New access token, new refresh token, and user profile.

### `POST /api/v1/auth/logout`
- Purpose: Invalidate the stored refresh token hash for the current token pair.
- Authentication: No explicit bearer token requirement in the route, but a valid refresh token is required.
- Request body:
```json
{
  "refresh_token": "..."
}
```
- Response summary: Success message confirming logout.

### `GET /api/v1/auth/me`
- Purpose: Return the current authenticated user profile.
- Authentication: Yes.
- Request body: None.
- Response summary: Current user `id`, `username`, `email`, and `role`.

## Conversation Routes

### `POST /api/v1/conversations`
- Purpose: Create a new conversation for the logged-in user.
- Authentication: Yes.
- Request body:
```json
{
  "title": "New Conversation"
}
```
- Response summary: Conversation metadata including `conversation_id`, `title`, `document_mode`, timestamps, and `user_id`.

### `GET /api/v1/conversations`
- Purpose: List the current user's conversations sorted by most recently updated.
- Authentication: Yes.
- Request body: None.
- Response summary: Array of conversation metadata objects.

### `GET /api/v1/conversations/{conversation_id}`
- Purpose: Fetch one conversation with its message history.
- Authentication: Yes.
- Request body: None.
- Response summary: Conversation metadata plus an ordered `messages` array.

### `PATCH /api/v1/conversations/{conversation_id}/document-mode`
- Purpose: Enable or disable document mode for a conversation.
- Authentication: Yes.
- Request body:
```json
{
  "document_mode": true
}
```
- Response summary: Updated conversation metadata.

### `DELETE /api/v1/conversations/{conversation_id}`
- Purpose: Delete a conversation and its associated messages.
- Authentication: Yes.
- Request body: None.
- Response summary: `{ "success": true }`

## Chat Routes

### `POST /api/v1/chat/message`
- Purpose: Store a single message manually in a conversation.
- Authentication: Yes.
- Request body:
```json
{
  "conversation_id": "conversation-id",
  "message": "Hello",
  "role": "user",
  "emotion": "neutral"
}
```
- Response summary: Stored message record with `message_id`, `conversation_id`, `role`, `content`, `emotion`, timestamp, and `user_id`.

### `GET /api/v1/chat/messages/{conversation_id}`
- Purpose: Return all stored messages for a conversation.
- Authentication: Yes.
- Request body: None.
- Response summary: Ordered array of message objects.

### `POST /api/v1/chat/complete`
- Purpose: Main AI chat endpoint. Saves the user message, builds prompt context, optionally uses memory and document retrieval, and returns the assistant reply.
- Authentication: Yes.
- Request body:
```json
{
  "conversation_id": "conversation-id",
  "message": "Summarize the selected document",
  "document_mode": true,
  "document_ids": ["document-id-1"]
}
```
- Response summary: `{ "response": "..." }`
- Notes:
  - Uses Ollama chat API for generation.
  - Supports prompt leakage refusal behavior.
  - Supports memory retrieval and emotion-aware response styling.
  - When `document_mode` is enabled without selected documents, returns a guided response asking the user to select a document first.

### `POST /api/v1/chat/ollama-test`
- Purpose: Simple authenticated test endpoint for Ollama generation.
- Authentication: Yes.
- Request body:
```json
{
  "message": "Hello"
}
```
- Response summary: `{ "response": "..." }`

## Document Routes

### `POST /api/v1/documents/upload`
- Purpose: Upload a PDF, DOCX, or TXT file, save metadata, and index text chunks for RAG.
- Authentication: Yes.
- Request body: `multipart/form-data` with `file`.
- Response summary: Uploaded document metadata including `document_id`, generated filename, file type, size, and upload date.

### `GET /api/v1/documents`
- Purpose: List the current user's uploaded documents.
- Authentication: Yes.
- Request body: None.
- Response summary: Array of document metadata records.

### `GET /api/v1/documents/{document_id}`
- Purpose: Fetch metadata for a specific uploaded document.
- Authentication: Yes.
- Request body: None.
- Response summary: Document metadata including original filename, storage path, and timestamps.

### `GET /api/v1/documents/{document_id}/download`
- Purpose: Download an uploaded document file.
- Authentication: Yes.
- Request body: None.
- Response summary: File download response.

### `DELETE /api/v1/documents/{document_id}`
- Purpose: Delete a document, remove its stored file, and delete its RAG chunks from Chroma.
- Authentication: Yes.
- Request body: None.
- Response summary: Success message confirming deletion.

## Memory Routes

### `POST /api/v1/memory`
- Purpose: Create a structured memory record manually.
- Authentication: Yes.
- Request body:
```json
{
  "content": "User prefers concise answers.",
  "memory_type": "preference",
  "importance_score": 0.8,
  "source_conversation_id": "optional-conversation-id"
}
```
- Response summary: Created memory record with timestamps and identifiers.

### `GET /api/v1/memory`
- Purpose: List the current user's structured memories.
- Authentication: Yes.
- Request body: None.
- Response summary: Array of memory records.
- Notes: Legacy memory classifications are repaired before returning results.

### `GET /api/v1/memory/{memory_id}`
- Purpose: Fetch one memory record.
- Authentication: Yes.
- Request body: None.
- Response summary: Memory record.

### `PATCH /api/v1/memory/{memory_id}`
- Purpose: Update memory content, type, or importance score.
- Authentication: Yes.
- Request body: Partial JSON body with any of `content`, `memory_type`, `importance_score`.
- Response summary: Updated memory record.

### `DELETE /api/v1/memory/{memory_id}`
- Purpose: Delete a memory and remove its embedding from vector storage.
- Authentication: Yes.
- Request body: None.
- Response summary: Success message confirming deletion.

## RAG Routes

### `POST /api/v1/rag/search`
- Purpose: Search document chunks for the current user directly.
- Authentication: Yes.
- Request body:
```json
{
  "query": "What are the key findings?",
  "top_k": 5
}
```
- Response summary: Array of matching chunks with `chunk_text`, `document_id`, and `similarity_score`.

## Admin and System Status Routes

All admin routes require an authenticated admin user.

### `GET /api/v1/admin/stats`
- Purpose: Return high-level counts for users, conversations, messages, and documents.
- Authentication: Admin only.
- Request body: None.
- Response summary: Aggregate counts object.

### `GET /api/v1/admin/users`
- Purpose: List users for the admin user-management table.
- Authentication: Admin only.
- Request body: None.
- Response summary: Array of user records with `user_id`, `email`, `role`, and `is_active`.

### `GET /api/v1/admin/system/status`
- Purpose: Return live service health snapshots for backend API, MongoDB, authentication, memory, and RAG.
- Authentication: Admin only.
- Request body: None.
- Response summary: Status object with per-service labels, states, details, optional latency, and `checked_at`.

### `PATCH /api/v1/admin/users/{user_id}/disable`
- Purpose: Disable a user account.
- Authentication: Admin only.
- Request body: None.
- Response summary: User status payload with `is_active: false`.

### `PATCH /api/v1/admin/users/{user_id}/enable`
- Purpose: Re-enable a disabled user account.
- Authentication: Admin only.
- Request body: None.
- Response summary: User status payload with `is_active: true`.

### `DELETE /api/v1/admin/users/{user_id}`
- Purpose: Delete a non-admin user account.
- Authentication: Admin only.
- Request body: None.
- Response summary: Success message.

### `GET /api/v1/admin/dashboard/summary`
- Purpose: Power the admin dashboard summary cards.
- Authentication: Admin only.
- Request body: None.
- Response summary: Counts for users, active users, disabled users, conversations, messages, and documents.

### `GET /api/v1/admin/dashboard/recent-users`
- Purpose: Return recently created users for the dashboard table.
- Authentication: Admin only.
- Request body: None. Optional query param: `limit`.
- Response summary: Array of recent users with `user_id`, `email`, `role`, `is_active`, and `created_at`.

## Verification Notes

- The route groups above were verified against `backend/app/main.py` and the router files in `backend/app/routers/`.
- If additional experimental endpoints are introduced later, verify them in backend routers before adding them to this specification.

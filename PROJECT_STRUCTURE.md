# Dhiti Project Structure

This document explains how the Dhiti project is organized and how the main features work.

## 1. Top-Level Folders

`backend/`
FastAPI backend, MongoDB models, authentication, chat logic, memory system, RAG, and admin APIs.

`frontend/`
React frontend for chat, documents, settings, memory management, and admin pages.

`test_files/`
Sample files used during local testing.

`backend/tests/`
Automated backend tests for auth, chat, memory, admin, and RAG behavior.

## 2. Backend Folder Structure

`backend/app/main.py`
Starts the FastAPI app, loads routers, connects MongoDB, and initializes the RAG service.

`backend/app/config.py`
Stores environment-based settings like MongoDB URI, JWT secrets, file size limits, chat limits, and similarity thresholds.

`backend/app/db.py`
Creates the MongoDB connection and registers Beanie document models.

`backend/app/models.py`
Defines MongoDB document models:

- `User`
- `Conversation`
- `Message`
- `Memory`
- `DocumentRecord`

`backend/app/auth.py`
Contains password hashing and JWT helper functions.

`backend/app/routers/`
Each router file contains one API area:

- `auth.py`: register, login, refresh token, logout, current user
- `chat.py`: save messages, chat completion, prompt building, memory injection
- `conversations.py`: create, list, update, delete conversations
- `documents.py`: upload, list, download, delete documents
- `memory.py`: create, read, update, delete user memories
- `rag.py`: direct RAG search endpoint
- `admin.py`: admin user management
- `admin_dashboard.py`: summary metrics and recent users

`backend/app/services/`
Project logic that is shared across routers:

- `ollama.py`: sends prompts to the local Ollama model
- `rag.py`: extracts document text, chunks it, embeds it, and queries Chroma
- `memory_extraction.py`: finds user facts in messages and stores them
- `memory_retrieval.py`: indexes memories in Chroma and retrieves relevant ones
- `rate_limiter.py`: simple in-memory rate limit for chat completion

`backend/chroma_db/`
Persistent ChromaDB storage for both document chunks and semantic memory vectors.

`backend/uploads/`
Uploaded files stored on disk before and after indexing.

## 3. Frontend Folder Structure

`frontend/src/main.jsx`
Frontend entry point.

`frontend/src/app/AppRouter.jsx`
Defines public routes, protected app routes, and admin routes.

`frontend/src/contexts/AuthContext.jsx`
Stores login state, session persistence, logout handling, and disabled-account handling.

`frontend/src/lib/`
Shared helper code:

- `apiClient.js`: Axios client with JWT token attachment
- `adminApi.js`: Admin API helpers
- `uiHelpers.js`: UI formatting helpers

`frontend/src/components/`
Reusable UI pieces:

- `app/`: main shell and sidebar
- `auth/`: route protection
- `chat/`: message bubbles and typing indicator
- `admin/`: admin route and layout
- `layout/`: page shells and backgrounds
- `branding/`: brand mark

`frontend/src/pages/`
Screen-level pages:

- `ChatPage.jsx`
- `DocumentsPage.jsx`
- `SettingsPage.jsx`
- `auth/`
- `admin/`

## 4. Main Data Flow

### Authentication Flow

1. User registers or logs in from the frontend.
2. Backend verifies credentials and creates JWT access and refresh tokens.
3. Frontend stores tokens in localStorage.
4. `apiClient` adds the access token to future requests.
5. Protected routes use `/auth/me` to confirm the session.

### Conversation and Chat Flow

1. Frontend creates or selects a conversation.
2. User sends a message to `/api/v1/chat/complete`.
3. Backend loads recent message history from MongoDB.
4. Backend extracts memories from the current message.
5. Backend retrieves relevant stored memories.
6. If document mode is on, backend retrieves relevant document chunks.
7. Backend builds the final prompt and sends it to Ollama.
8. Backend stores both user and assistant messages in the conversation history.
9. Frontend reloads the conversation so the full saved history is shown.

## 5. Memory Flow

Dhiti has a structured long-term memory system based on the `Memory` model.

### Memory Extraction

File: `backend/app/services/memory_extraction.py`

1. User sends a normal chat message.
2. Regex rules check for useful personal facts such as:
   - name
   - education
   - occupation
   - preferences
   - goals
   - location
   - relationships
3. Low-value greetings like `hello` and `thanks` are ignored.
4. New facts are stored in MongoDB as structured `Memory` records.
5. Duplicate `user_id + content` pairs are skipped.

### Memory Indexing

File: `backend/app/services/memory_retrieval.py`

1. After a memory is saved, it is embedded with the same model used by RAG.
2. The embedding is stored in a separate Chroma collection:
   `dhiti_user_memories`
3. Metadata stores:
   - `memory_id`
   - `user_id`
   - `memory_type`
   - `importance_score`
   - timestamps

### Memory Retrieval

1. Before chat response generation, the current user message is embedded.
2. Chroma searches only memories that belong to that user.
3. Results are filtered by similarity threshold.
4. Final ranking uses:
   `semantic similarity + importance score`
5. Top memories are injected into the prompt as:
   `Relevant User Memories`

### Direct Recall Shortcuts

Some self-questions are answered directly from stored memory without calling the model:

- `What is my name?`
- `What do I study?`
- `What is my occupation?`
- `What is my profession?`

This helps avoid hallucination when the answer is already known.

## 6. RAG Flow

File: `backend/app/services/rag.py`

1. User uploads a PDF, DOCX, or TXT file.
2. Backend saves the file in `backend/uploads/`.
3. Text is extracted from the file.
4. Text is split into overlapping chunks.
5. Each chunk is embedded with `all-MiniLM-L6-v2`.
6. Chunks and metadata are stored in Chroma collection:
   `dhiti_document_chunks`
7. In document mode, the current question is embedded and matched against stored chunks.
8. Relevant chunks are added to the prompt as document context.

## 7. Admin Flow

### Admin User Management

File: `backend/app/routers/admin.py`

Admins can:

- list users
- disable users
- enable users
- delete non-admin users

### Admin Dashboard

Files:

- `backend/app/routers/admin_dashboard.py`
- `frontend/src/pages/admin/AdminDashboardPage.jsx`

The dashboard shows:

- total users
- active users
- disabled users
- total conversations
- total messages
- total documents
- recent users

The backend returns simple counts and recent-user data. The frontend displays them using cards, charts, and tables.

## 8. Why the Project Is Split This Way

The structure is kept simple:

- `routers/` handles HTTP requests and responses
- `services/` handles reusable project logic
- `models/` defines MongoDB data
- `pages/` builds screens
- `components/` builds reusable UI pieces
- `lib/` stores frontend helper functions

This keeps each file focused while still being easy to follow during a project review or viva.

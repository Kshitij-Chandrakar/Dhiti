# Product Requirements

## Assignment Objective

Build a working MVP for the B2World technical assignment that demonstrates an AI assistant with authenticated users, conversation continuity, memory foundations, document-aware chat, and a professional product shell.

## MVP Requirements

- User registration and login
- Secure password storage
- JWT-based authenticated sessions
- User-scoped conversation history
- AI chat with a local model
- Long-term memory foundation
- Emotion-aware support at MVP level
- Document upload and document-grounded chat
- RAG retrieval for uploaded files
- Admin/system status visibility
- Professional frontend experience

## Implemented Features

- Register/login/logout/refresh/me auth flow
- Password hashing and refresh-token storage
- Conversation create/list/detail/delete
- Chat completion flow using Ollama chat API
- Conversation title generation from first user message
- Prompt leakage and hidden-instruction refusal safeguards
- Memory extraction for identity, preference, education, occupation, goals, location, relationship, and project-issue patterns
- Memory retrieval with vector support
- Emotion detection with lightweight rule-based logic
- Simple emotional shortcut behavior for short messages
- Document upload for PDF, DOCX, and TXT
- Document storage metadata plus local file persistence
- Chroma-based chunk indexing and RAG retrieval
- Admin stats, recent users, and system status checks

## Planned Features

- Text-to-speech
- Speech-to-text
- Full voice interaction
- Multilingual support
- Cloud deployment and performance optimization
- Advanced admin analytics

## Requirement Mapping

| Requirement | Status | Notes |
|---|---|---|
| Authentication & user management | Implemented | Register, login, refresh, logout, current-user, admin role checks |
| Human-like conversational engine | MVP implemented | Local Ollama integration with prompt tuning and natural-response improvements |
| Long-term memory | MVP implemented | Structured memory extraction, storage, retrieval, and settings management |
| Emotion detection | MVP implemented | Rule-based emotion detector with response-style adjustment |
| Document chat / RAG | Implemented | Upload, chunking, embeddings, Chroma retrieval, document mode |
| Admin oversight | Basic implemented | Dashboard summary, recent users, system status, user enable/disable/delete |
| Voice interaction | Planned | UI hints exist, full flow not complete |
| Multilingual support | Planned | Not implemented end-to-end |
| Deployment | Prepared / pending | No verified public deployment link documented |

## User Flows

## Register and login

1. User opens Dhiti
2. User registers or logs in
3. Backend returns JWT access and refresh tokens
4. Frontend stores session data and unlocks protected routes

## Chat

1. User opens the chat workspace
2. User selects or creates a conversation
3. User sends a message
4. Backend loads history and returns an assistant response
5. Messages are stored under the user and conversation

## Memory

1. User shares a useful personal fact or project issue
2. Backend extracts structured memory when a supported pattern is detected
3. Memory is stored in MongoDB and embedded for retrieval
4. Later, relevant memory can shape the assistant response

## Emotion-aware chat

1. User sends a short or emotional message
2. Backend applies rule-based emotion detection
3. Response tone is adjusted without exposing internal emotion labels

## Document upload

1. User uploads a PDF, DOCX, or TXT file
2. Backend stores the file locally
3. Metadata is stored in MongoDB
4. Extracted text is chunked and indexed into Chroma

## Document mode

1. User enables document mode in a conversation
2. User selects one or more uploaded documents
3. Chat requests include `document_mode` and `document_ids`

## RAG question answering

1. User asks a question in document mode
2. Backend retrieves relevant document chunks from Chroma
3. Retrieved context is added to the prompt
4. Dhiti answers from the selected document context when enough evidence exists

## Admin system status

1. Admin opens the dashboard
2. Frontend loads summary data, recent users, and live system status
3. Backend checks MongoDB, authentication, memory, and RAG availability
4. Admin can inspect basic platform health

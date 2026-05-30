# Product Requirements Document (PRD)

# Dhiti — AI Conversational Assistant with Avatar (MVP)

---

# Implementation Status Note (May 29, 2026)

Current backend implementation is auth-first and includes:

* `POST /api/v1/auth/register`
* `POST /api/v1/auth/login`
* `POST /api/v1/auth/refresh`
* `POST /api/v1/auth/logout`
* `GET /api/v1/auth/me`
* `GET /api/v1/health`

Chat, documents, memory, and avatar modules in this PRD are planned MVP scope and not fully implemented yet.

---

# 1. Project Overview

| Field                | Details                                 |
| -------------------- | --------------------------------------- |
| Product Name         | Dhiti                                   |
| Project Type         | AI Conversational Assistant             |
| Version              | MVP (Minimum Viable Product)            |
| Development Type     | Full-Stack AI Application               |
| Target Users         | Students, professionals, AI enthusiasts |
| Development Duration | 4 Weeks                                 |
| Status               | Planning & Development                  |

---

# 2. Project Objective

Build a lightweight and scalable AI conversational platform capable of:

* Human-like conversations
* Long-term conversational memory
* Document understanding (RAG)
* Real-time streaming chat
* AI avatar interaction
* Multi-user support
* Secure authentication system

The MVP focuses on building a stable AI assistant optimized for low-resource local development systems.

---

# 3. MVP Goals

The primary goals of the MVP are:

* Build stable AI chat architecture
* Implement secure authentication
* Integrate lightweight local LLM
* Create persistent memory system
* Implement document-based chat (RAG)
* Add animated AI avatar interface
* Deploy working production-ready application

---

# 4. Core MVP Features

## Module 1: Authentication & User Management

### Features

* User Registration
* User Login
* JWT Authentication
* Password Hashing (bcrypt)
* Protected Routes
* Logout System
* Session Persistence

### Security Features

* Password encryption
* JWT token validation
* Input validation
* Secure API endpoints
* CORS protection

### API Endpoints

```http
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

---

## Module 2: AI Conversational Chat System

### Features

* Real-time chat interface
* Multi-turn conversations
* Streaming AI responses
* Chat history storage
* Context-aware responses
* WebSocket streaming communication

### Specifications

| Feature       | Value                  |
| ------------- | ---------------------- |
| Model         | Phi-3 Mini / TinyLlama |
| Runtime       | Ollama                 |
| Response Type | Streaming              |
| Max Tokens    | 1024                   |
| Temperature   | 0.7                    |
| Quantization  | Q4_K_M                 |

### Real-time Communication

* WebSocket for streaming AI responses
* Live message updates
* Real-time chat interaction

### API Endpoints

```http
WS   /api/v1/chat/stream
GET  /api/v1/chat/history
POST /api/v1/chat/message
DELETE /api/v1/chat/{conversation_id}
```

---

## Module 3: Long-Term Memory System

### Features

* Conversation storage
* Semantic memory retrieval
* Context persistence
* User-specific memory
* Memory-based responses

### Technologies

| Component       | Technology            |
| --------------- | --------------------- |
| Vector Database | ChromaDB              |
| Embeddings      | Sentence Transformers |
| Embedding Model | all-MiniLM-L6-v2      |

---

## Module 4: Document Chat (RAG System)

### Supported Files

* PDF
* DOCX
* TXT

### Features

* File upload
* Text extraction
* Chunking
* Embedding generation
* Semantic retrieval
* AI question answering
* Document summarization

### API Endpoints

```http
POST   /api/v1/documents/upload
GET    /api/v1/documents/list
DELETE /api/v1/documents/{document_id}
POST   /api/v1/documents/chat
```

---

## Module 5: AI Avatar Interface

### Features

* Static AI avatar
* Animated speaking state
* Typing indicators
* Avatar glow/pulse animation
* Real-time response animation
* Smooth UI transitions
* Idle & active avatar states

### Technologies

| Component | Technology         |
| --------- | ------------------ |
| Avatar UI | React              |
| Animation | Framer Motion      |
| Styling   | Tailwind CSS       |
| Assets    | PNG / SVG / Lottie |

---

## Module 6: Frontend Chat Interface

### Features

* Responsive UI
* Real-time chat updates
* Chat history sidebar
* Loading indicators
* Streaming text display
* Dark/Light theme
* Document upload UI
* Authentication pages
* AI avatar integration

### Pages

| Page      | Purpose                  |
| --------- | ------------------------ |
| Login     | User authentication      |
| Register  | Account creation         |
| Dashboard | Main chat interface      |
| Documents | File upload & management |

---

# 5. System Architecture

```text
Frontend (React + Vite)
        ↓
WebSocket Communication
        ↓
FastAPI Backend
        ↓
Authentication Layer (JWT)
        ↓
Chat Service
        ↓
Memory Retrieval (ChromaDB)
        ↓
LLM Processing (Ollama)
        ↓
Response Streaming
        ↓
Frontend UI + Avatar Animation
```

---

# 6. Technology Stack

| Category                | Technology             |
| ----------------------- | ---------------------- |
| Frontend Framework      | React.js + Vite        |
| Styling                 | Tailwind CSS           |
| Animation               | Framer Motion          |
| Backend Framework       | FastAPI                |
| Authentication          | JWT                    |
| Password Hashing        | bcrypt                 |
| Database                | MongoDB                |
| ODM                     | Beanie + Motor         |
| AI Runtime              | Ollama                 |
| LLM Model               | Phi-3 Mini / TinyLlama |
| Quantization            | Q4_K_M                 |
| Vector Database         | ChromaDB               |
| Embeddings              | all-MiniLM-L6-v2       |
| Document Parsing        | PyPDF2, python-docx    |
| Real-time Communication | WebSocket              |
| HTTP Client             | Axios                  |
| Routing                 | React Router DOM       |
| Deployment Frontend     | Vercel                 |
| Deployment Backend      | Render / Railway       |
| Version Control         | GitHub                 |

---

# 7. AI Runtime Requirements

## Recommended System

| Component | Requirement     |
| --------- | --------------- |
| RAM       | 16GB            |
| GPU VRAM  | 4GB             |
| Storage   | SSD Recommended |
| Runtime   | Ollama          |

---

# 8. Database Schema

## Users Collection

```json
{
  "_id": "ObjectId",
  "email": "user@example.com",
  "password_hash": "hashed_password",
  "name": "User Name",
  "created_at": "timestamp"
}
```

## Conversations Collection

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "messages": [],
  "created_at": "timestamp"
}
```

## Documents Collection

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "filename": "document.pdf",
  "file_path": "storage/path",
  "created_at": "timestamp"
}
```

---

# 9. API Architecture

## Authentication APIs

```http
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

## Chat APIs

```http
POST   /api/v1/chat/message
GET    /api/v1/chat/history
DELETE /api/v1/chat/{conversation_id}
WS     /api/v1/chat/stream
```

## Document APIs

```http
POST   /api/v1/documents/upload
GET    /api/v1/documents/list
DELETE /api/v1/documents/{document_id}
POST   /api/v1/documents/chat
```

---

# 10. Security Requirements

* JWT token authentication
* Password hashing using bcrypt
* Protected API routes
* Token expiration handling
* Input validation
* CORS configuration
* Secure headers
* File upload validation

---

# 11. Performance Requirements

| Metric               | Target  |
| -------------------- | ------- |
| API Response Time    | < 500ms |
| Chat Streaming Start | < 2s    |
| LLM Response Time    | < 5s    |
| Vector Search        | < 500ms |
| Page Load Time       | < 3s    |
| Concurrent Users     | 50+     |

---

# 12. Error Handling Strategy

* Backend exception handlers
* User-friendly frontend messages
* Logging for debugging
* Validation at all endpoints

---

# 13. Deployment Strategy

## Frontend

* Vercel
* Automatic deployment from GitHub

## Backend

* Render / Railway
* FastAPI deployment
* Environment variable configuration

## Database

* MongoDB Atlas
* ChromaDB persistent storage

---

# 14. Environment Variables

```env
MONGODB_URI=
JWT_SECRET=
OLLAMA_BASE_URL=
CHROMADB_PATH=
FRONTEND_URL=
BACKEND_URL=
```

---

# 15. Folder Structure

```text
/project
├── frontend/
├── backend/
├── documentation/
├── README.md
```

---

# 16. Development Rules

* Use pinned dependency versions
* Separate frontend & backend
* No hardcoded credentials
* Modular code structure
* Use environment variables
* Write reusable components
* Use Git branches properly
* Test APIs before frontend integration

---

# 17. Testing Strategy

## Backend Testing

* API endpoint testing
* Authentication testing
* Database testing
* Validation testing

## Frontend Testing

* UI rendering tests
* Component testing
* Route protection testing
* Form validation testing
* Avatar state testing

## Integration Testing

* Frontend-backend API communication
* Chat streaming flow testing
* Authentication flow testing
* Document upload & RAG flow testing
* WebSocket connection testing

---

# 18. Success Metrics

| Metric                     | Goal                    |
| -------------------------- | ----------------------- |
| Stable Chat Responses      | Yes                     |
| Successful Authentication  | 100%                    |
| Document Chat Accuracy     | > 85%                   |
| Memory Retrieval Relevance | > 80%                   |
| Avatar Responsiveness      | Smooth animations       |
| Deployment Stability       | 99% uptime              |
| User Experience            | Smooth chat interaction |

---

# 19. Deliverables

1. Working Frontend Application
2. Working Backend APIs
3. Authentication System
4. AI Chat Integration
5. Memory System
6. Document Chat (RAG)
7. AI Avatar Interface
8. Deployment Links
9. GitHub Repository
10. API Documentation
11. Setup Documentation

---

# 20. Project Timeline

| Week   | Tasks                                   |
| ------ | --------------------------------------- |
| Week 1 | Setup, MongoDB, Authentication          |
| Week 2 | Chat System, LLM Integration            |
| Week 3 | Memory System, RAG                      |
| Week 4 | Avatar Integration, Testing, Deployment |

---

# 21. Future Scope

* Voice interaction
* Emotion detection
* 3D AI avatars
* Lip-sync avatars
* Multilingual support
* Analytics dashboard
* Real-time voice streaming
* Advanced memory summarization
* Microservices architecture
* Mobile application

---

# 22. Final Summary

Dhiti MVP is a lightweight production-oriented AI conversational assistant focused on:

* Secure authentication
* Conversational AI
* Long-term memory
* Document understanding
* Lightweight AI avatar interaction
* Real-time WebSocket chat streaming

The MVP prioritizes:

* Stability
* Scalability foundation
* Clean architecture
* Maintainable development
* Low-resource local execution
* Practical deployment


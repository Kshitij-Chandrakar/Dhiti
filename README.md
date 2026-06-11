# Dhiti

Dhiti is an MVP AI-powered document and knowledge assistant built for the B2World technical assignment. It supports authentication, chat, conversation history, long-term memory foundation, emotion-aware responses, document upload, Document Mode, RAG-based document question answering, and admin/system status monitoring.

## Project Overview

Dhiti is designed to go beyond a basic chatbot by combining:

- authenticated user sessions
- persistent conversation history
- memory-aware personalization
- uploaded-document understanding
- grounded RAG-based responses

The current repository is prepared as a final MVP submission package.

To run Dhiti locally, install backend dependencies from `backend/requirements.txt`, install frontend dependencies using `npm install`, create `backend/.env` from `backend/.env.example`, configure MongoDB, start Ollama with the required model, then run the backend and frontend servers.

## Core Features

- User registration and login
- Password encryption and JWT authentication
- User-specific conversations and message history
- AI chat through a local Ollama model
- Prompt leakage refusal behavior
- Long-term memory foundation with user-fact recall
- Rule-based emotion-aware response support
- Document upload for PDF, DOCX, and TXT
- Document Mode for grounded answers
- Chroma-based vector retrieval
- Admin dashboard summary and system status monitoring

## Assignment Requirement Mapping

| Requirement | Dhiti MVP Status |
|---|---|
| Authentication & User Management | Implemented |
| Human-like Conversational Engine | MVP implemented |
| Long-Term Memory | MVP implemented |
| Emotion Detection | MVP implemented |
| Document Chat / RAG | Implemented |
| Voice Interaction | Planned / future work |
| Multilingual Support | Planned / future work |
| Admin Analytics | Basic admin/system status implemented |
| Deployment | Prepared / pending final hosting |

## Tech Stack

- Frontend: React, Vite, React Router, React Query, Axios, Framer Motion
- Backend: FastAPI, Beanie, MongoDB, PyJWT, Passlib
- AI: Ollama local LLM
- Retrieval: ChromaDB, sentence-transformers
- Document parsing: PyPDF2, python-docx

## Folder Structure

```text
Dhiti/
|-- backend/
|-- frontend/
|-- documentation/
|-- README.md
`-- .gitignore
```

## Backend Setup

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Create `backend/.env` from `backend/.env.example` and configure MongoDB and JWT secrets before starting the server.

Dhiti currently expects this Ollama model:

```powershell
ollama pull llama3.2:3b
```

## Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Create `frontend/.env` from `frontend/.env.example` if needed.

## Running Tests

```powershell
cd backend
python -m compileall app
pytest tests
```

```powershell
cd frontend
npm run build
```

## Documentation

- [Product Overview](documentation/PRODUCT_OVERVIEW.md)
- [API Specification](documentation/API_SPECIFICATION.md)
- [Database Design](documentation/DATABASE_DESIGN.md)
- [System Architecture](documentation/SYSTEM_ARCHITECTURE.mmd)
- [Project Status](documentation/PROJECT_STATUS.md)
- [Roadmap](documentation/ROADMAP.md)

## Demo Flow

1. Register or log in
2. Start a normal chat
3. Share a fact Dhiti can remember and ask it later
4. Send a short emotional message and observe softer response behavior
5. Upload a document
6. Enable Document Mode and ask a grounded question
7. Open the admin/system status panel

## Known Limitations

- Voice interaction is planned but not fully implemented yet.
- Multilingual support is planned.
- Emotion detection is lightweight and rule-based.
- Local model quality depends on hardware.
- Running Whisper, LLM, TTS, embeddings, RAG, and memory together requires stronger compute.

## Future Improvements

- Text-to-speech
- Speech-to-text
- Full voice flow
- Better multilingual support
- Cloud deployment and optimization
- Richer admin analytics

## Final Note

Dhiti is submission-ready as an honest MVP package focused on authenticated chat, memory foundations, document-grounded assistance, and clean project handover documentation.

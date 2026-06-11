# Project Handover

## Overview

Dhiti is being handed over as an MVP AI-powered document and knowledge assistant. The codebase is split into:

- `backend/` for FastAPI, MongoDB, Ollama integration, memory, and RAG
- `frontend/` for the React user interface
- `documentation/` for final project documentation

## How to Run the Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## How to Run the Frontend

```powershell
cd frontend
npm install
npm run dev
```

## How to Run Tests and Validation

## Backend

```powershell
cd backend
python -m compileall app
pytest tests
```

## Frontend

```powershell
cd frontend
npm run build
```

## Required Environment Variables

## Backend

Based on `backend/.env.example`:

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

## Frontend

Based on `frontend/.env.example`:

- `VITE_API_BASE_URL`

## Required Ollama Model

Dhiti currently expects:

```powershell
ollama pull llama3.2:3b
```

and a running Ollama server on:

- `http://localhost:11434`

## Demo Flow

1. Register or log in
2. Start a normal conversation
3. Share a user fact and later ask Dhiti to recall it
4. Send a short emotional message and observe softer response behavior
5. Upload a PDF, DOCX, or TXT file
6. Enable document mode and ask a grounded question about the selected file
7. Open the admin panel with an admin account and review system status

## Known Limitations

- Voice interaction is planned but not fully implemented yet
- Speech-to-text is planned
- Text-to-speech is planned
- Multilingual support is planned
- Emotion detection is lightweight and rule-based
- Local model quality and latency depend on available hardware
- Running LLM, embeddings, memory, and document retrieval together benefits from stronger compute
- Deployment may still require final hosting setup

## Troubleshooting Notes

- If login works but chat fails, verify Ollama is running
- If document upload succeeds but answers are weak, verify the file contains extractable text
- If scanned PDFs do not retrieve well, OCR support is not yet implemented
- If backend startup fails, verify MongoDB connectivity and `.env` values
- If the frontend cannot reach the backend, verify `VITE_API_BASE_URL`
- Do not commit runtime files from `backend/uploads/` or `backend/chroma_db/`

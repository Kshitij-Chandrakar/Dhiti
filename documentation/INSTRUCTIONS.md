# Developer Instructions

## Backend Setup

1. Open a terminal in `backend/`
2. Create a virtual environment:

```powershell
python -m venv .venv
.venv\Scripts\activate
```

3. Install dependencies:

```powershell
pip install -r requirements.txt
```

4. Create `.env` from `.env.example` and set required values:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `JWT_REFRESH_SECRET`
   - optional runtime tuning values such as upload size and similarity thresholds

## Frontend Setup

1. Open a terminal in `frontend/`
2. Install dependencies:

```powershell
npm install
```

3. Create `.env` from `.env.example` if needed:
   - `VITE_API_BASE_URL=http://localhost:8000/api/v1`

## Required Services

## MongoDB

- Start a MongoDB instance that matches `MONGODB_URI`
- Local example:
  - `mongodb://localhost:27017/dhiti_db`

## Ollama

- Start Ollama locally
- Pull the required model:

```powershell
ollama pull llama3.2:3b
```

- Dhiti currently expects the Ollama chat API on:
  - `http://localhost:11434`

## Running the Application

## Start backend

```powershell
cd backend
uvicorn app.main:app --reload
```

## Start frontend

```powershell
cd frontend
npm run dev
```

## Validation Commands

## Backend validation

```powershell
cd backend
python -m compileall app
pytest tests
```

## Frontend validation

```powershell
cd frontend
npm run build
```

## Important Notes

- Do not commit runtime files under `backend/uploads/`
- Do not commit runtime vector data under `backend/chroma_db/`
- Do not commit local cache folders such as `.pytest_cache/`
- Do not commit local design-export artifacts such as `Dhiti_figma_export/`
- Do not commit temporary test assets from `test_files/`

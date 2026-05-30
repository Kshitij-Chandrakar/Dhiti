# Dhiti Backend

## Setup

1. Create a Python virtual environment:

```bash
python -m venv .venv
```

2. Activate the env:

```bash
.\.venv\Scripts\activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Copy `.env.example` to `.env` and set at least:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `JWT_REFRESH_SECRET`

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

## Available endpoints

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- `GET /api/v1/health`

## Important request notes

- `POST /api/v1/auth/login` uses `OAuth2PasswordRequestForm`, so send `x-www-form-urlencoded` with:
  - `username=<email>`
  - `password=<password>`
- Password hashing uses bcrypt behavior with a 72-byte input limit. The backend truncates to 72 characters before hash/verify.

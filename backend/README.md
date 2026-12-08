# AmendLens Backend (Phase 3 Foundation)

FastAPI + SQLite backend foundation for AmendLens.

## Setup

```powershell
cd backend
pip install -r requirements.txt
```

## Run Server

```powershell
cd backend
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Endpoints

- `GET /api/health` — Health check
- `GET /api/documents` — List stored document metadata
- Swagger UI: `http://127.0.0.1:8000/docs`

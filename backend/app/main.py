import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.database import Base, SessionLocal, engine
from app.models import document as _document_models  # noqa: F401
from app.routers.articles import router as articles_router
from app.routers.documents import router as documents_router
from app.routers.qa import router as qa_router
from app.schemas.document import HealthResponse

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AmendLens API",
    description="Backend foundation for AmendLens — Indian Constitutional & Legal Awareness.",
    version="0.1.0",
)

_default_origins = "http://localhost:5173,http://127.0.0.1:5173"
_cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", _default_origins).split(",")
    if origin.strip() and origin.strip() != "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred."},
    )


@app.get("/api/health", response_model=HealthResponse, tags=["Health"])
def health_check():
    """Verify API and SQLite database connectivity."""
    db_status = "ok"
    try:
        with SessionLocal() as db:
            db.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"
    return HealthResponse(status="ok", service="amendlens-backend", database=db_status)


app.include_router(documents_router)
app.include_router(articles_router)
app.include_router(qa_router)

from typing import List

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.document import DocumentMetadata
from app.schemas.document import DocumentMetadataResponse

router = APIRouter(prefix="/api/documents", tags=["Documents"])


@router.get("", response_model=List[DocumentMetadataResponse])
def list_documents(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(50, ge=1, le=100, description="Maximum records to return"),
    db: Session = Depends(get_db),
):
    """List stored constitutional document metadata records."""
    return db.query(DocumentMetadata).offset(skip).limit(limit).all()

from sqlalchemy import Column, DateTime, Integer, String
from sqlalchemy.sql import func

from app.database import Base


class DocumentMetadata(Base):
    """Stores metadata for registered constitutional and legal source documents."""

    __tablename__ = "document_metadata"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False, unique=True)
    file_size_bytes = Column(Integer, nullable=True)
    source_type = Column(String(100), nullable=False, default="constitution")
    verification_status = Column(String(100), nullable=False, default="pending_verification")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

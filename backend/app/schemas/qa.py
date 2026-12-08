from typing import List, Literal, Optional

from pydantic import BaseModel, Field


class QuestionRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=500, description="User's constitutional question")
    language: Literal["en", "kn"] = Field("en", description="Response language: 'en' or 'kn'")
    top_k: int = Field(3, ge=1, le=5, description="Number of evidence chunks to retrieve")


class CitationItem(BaseModel):
    chunk_id: str
    article_number: Optional[str] = None
    article_title: Optional[str] = None
    part: Optional[str] = None
    page_start: int
    page_end: int
    found_by: List[str]


class QuestionResponse(BaseModel):
    question: str
    language: Literal["en", "kn"]
    answer: str
    citations: List[CitationItem]
    insufficient_evidence: bool
    model: Optional[str] = None
    disclaimer: str = (
        "AmendLens provides educational constitutional awareness only and does not "
        "constitute professional legal advice."
    )

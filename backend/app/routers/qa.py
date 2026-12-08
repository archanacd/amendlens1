from fastapi import APIRouter, HTTPException

from app.schemas.qa import CitationItem, QuestionRequest, QuestionResponse
from app.services.groq_service import (
    GroqConfigError,
    GroqGenerationError,
    generate_grounded_answer,
)
from app.services.guardrails_service import (
    safe_fallback_message,
    validate_answer_citations,
    validate_evidence,
)
from app.services.retrieval_service import retrieve_evidence

router = APIRouter(prefix="/api", tags=["Question Answering"])


@router.post("/ask", response_model=QuestionResponse)
def ask_question(payload: QuestionRequest):
    """Retrieve Constitution evidence via hybrid search and generate a grounded answer via Groq."""
    evidence = retrieve_evidence(payload.question, top_k=payload.top_k)

    if not validate_evidence(evidence):
        return QuestionResponse(
            question=payload.question,
            language=payload.language,
            answer=safe_fallback_message(payload.language),
            citations=[],
            insufficient_evidence=True,
            model=None,
        )

    citations = [
        CitationItem(
            chunk_id=e["chunk_id"],
            article_number=e.get("article_number"),
            article_title=e.get("article_title"),
            part=e.get("part"),
            page_start=e["page_start"],
            page_end=e["page_end"],
            found_by=e["found_by"],
        )
        for e in evidence
    ]

    try:
        answer_text, model_name = generate_grounded_answer(
            question=payload.question,
            evidence=evidence,
            language=payload.language,
        )
    except GroqConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except GroqGenerationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    is_valid, _reason = validate_answer_citations(answer_text, evidence)
    if not is_valid:
        return QuestionResponse(
            question=payload.question,
            language=payload.language,
            answer=safe_fallback_message(payload.language),
            citations=citations,
            insufficient_evidence=True,
            model=model_name,
        )

    insufficient = "insufficient" in answer_text.lower() or "ಸಾಕಷ್ಟಿಲ್ಲ" in answer_text
    return QuestionResponse(
        question=payload.question,
        language=payload.language,
        answer=answer_text,
        citations=citations,
        insufficient_evidence=insufficient,
        model=model_name,
    )

from pydantic import ValidationError

from app.ai.llm_client import AIError, generate_json
from app.ai.prompts import RESUME_EXTRACTION_PROMPT
from app.schemas.ai import ResumeData


def extract_resume_information(resume_text: str) -> dict:
    raw = generate_json(RESUME_EXTRACTION_PROMPT.format(resume_text=resume_text[:20000]))
    try:
        return ResumeData.model_validate(raw).model_dump()
    except ValidationError as exc:
        raise AIError("The AI returned an unexpected resume format. Try again.") from exc

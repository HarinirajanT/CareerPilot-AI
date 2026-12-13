from pydantic import ValidationError

from app.ai.llm_client import AIError, generate_json
from app.ai.prompts import JOB_DESCRIPTION_PROMPT
from app.schemas.ai import JobData


def analyze_job_description(job_description: str) -> dict:
    raw = generate_json(JOB_DESCRIPTION_PROMPT.format(job_description=job_description))
    try:
        return JobData.model_validate(raw).model_dump()
    except ValidationError as exc:
        raise AIError("The AI returned an unexpected job format. Try again.") from exc

import json

from app.ai.llm_client import generate_response
from app.ai.prompts import RESUME_EXTRACTION_PROMPT


def extract_resume_information(
    resume_text: str,
) -> dict:

    prompt = RESUME_EXTRACTION_PROMPT.format(
        resume_text=resume_text
    )

    response = generate_response(prompt)

    try:
        return json.loads(response)

    except json.JSONDecodeError as exc:
        raise ValueError(
            "AI returned an invalid JSON response."
        ) from exc
from app.ai.llm_client import generate_response
from app.ai.prompts import JOB_DESCRIPTION_PROMPT


def analyze_job_description(
    job_description: str,
) -> dict:

    prompt = JOB_DESCRIPTION_PROMPT.format(
        job_description=job_description
    )

    response = generate_response(prompt)

    import json

    try:
        return json.loads(response)

    except json.JSONDecodeError as exc:
        raise ValueError(
            "AI returned an invalid JSON response."
        ) from exc
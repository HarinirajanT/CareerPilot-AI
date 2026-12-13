import json

import groq

from app.core.settings import settings


class AIError(Exception):
    """A model call failed. The message is safe to show to the user."""


def generate_response(prompt: str, as_json: bool = False) -> str:
    if not settings.GROQ_API_KEY:
        raise AIError("The server has no GROQ_API_KEY configured.")

    client = groq.Groq(api_key=settings.GROQ_API_KEY, timeout=60, max_retries=2)
    options = {"response_format": {"type": "json_object"}} if as_json else {}

    try:
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            temperature=0,
            **options,
        )
    except groq.RateLimitError as exc:
        raise AIError("The AI service is busy. Wait a minute and try again.") from exc
    except groq.APIError as exc:
        raise AIError("The AI service request failed. Try again.") from exc

    content = response.choices[0].message.content
    if not content:
        raise AIError("The AI returned an empty answer. Try again.")
    return content


def generate_json(prompt: str) -> dict:
    try:
        result = json.loads(generate_response(prompt, as_json=True))
    except json.JSONDecodeError as exc:
        raise AIError("The AI returned an unreadable answer. Try again.") from exc
    if not isinstance(result, dict):
        raise AIError("The AI returned an unexpected answer. Try again.")
    return result

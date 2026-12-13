from fastapi import HTTPException

from app.core.settings import settings


def validate_file(filename: str, content: bytes) -> None:
    if len(content) > settings.MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="The file is too large (5 MB limit).")

    if not filename.lower().endswith(".pdf") or not content.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")

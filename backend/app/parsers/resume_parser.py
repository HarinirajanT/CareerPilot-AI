import fitz
from fastapi import HTTPException

MAX_PAGES = 10


def extract_text_from_pdf(content: bytes) -> dict:
    """Extract text and statistics from PDF bytes."""
    try:
        with fitz.open(stream=content, filetype="pdf") as document:
            page_count = len(document)
            if page_count > MAX_PAGES:
                raise HTTPException(status_code=400, detail=f"Resumes are limited to {MAX_PAGES} pages.")
            text = "".join(page.get_text() for page in document).strip()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail="This PDF could not be read.") from exc

    if not text:
        raise HTTPException(status_code=400, detail="No text found. Scanned image PDFs are not supported.")

    return {
        "text": text,
        "page_count": page_count,
        "word_count": len(text.split()),
        "character_count": len(text),
    }

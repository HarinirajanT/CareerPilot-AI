import fitz


def extract_text_from_pdf(file_path: str) -> dict:
    """
    Extract text and statistics from a PDF.
    """

    document = fitz.open(file_path)

    text = ""

    page_count = len(document)

    for page in document:
        text += page.get_text()

    document.close()

    text = text.strip()

    return {
        "text": text,
        "page_count": page_count,
        "word_count": len(text.split()),
        "character_count": len(text),
    }
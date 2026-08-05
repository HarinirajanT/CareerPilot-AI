"""
Resume Analyzer

Combines all analyzer modules into a
single structured response.
"""

from app.analyzers.contact import analyze_contact
from app.analyzers.keyword_detector import (
    detect_keywords,
    keyword_statistics,
)
from app.analyzers.resume_health import (
    calculate_resume_health,
)
from app.analyzers.section_detector import (
    detect_sections,
    section_statistics,
)


def analyze_resume(
    text: str,
    page_count: int,
):
    """
    Analyze complete resume.

    Returns one structured dictionary.
    """

    # ============================
    # Document Statistics
    # ============================

    word_count = len(text.split())

    character_count = len(text)

    estimated_read_time = max(
        1,
        round(word_count / 200)
    )

    preview = text[:500].strip()

    # ============================
    # Contact Information
    # ============================

    contact = analyze_contact(text)

    # ============================
    # Sections
    # ============================

    detected_sections = detect_sections(text)

    section_info = section_statistics(
        detected_sections
    )

    # ============================
    # Keywords
    # ============================

    keywords = detect_keywords(text)

    keyword_info = keyword_statistics(
        keywords
    )

    # ============================
    # Resume Health
    # ============================

    resume_health = calculate_resume_health(
        contact=contact,
        detected_sections=detected_sections,
        word_count=word_count,
        keyword_count=keyword_info["keyword_count"],
    )

    # ============================
    # Final Response
    # ============================

    return {

        "document": {

            "page_count": page_count,

            "word_count": word_count,

            "character_count": character_count,

            "estimated_read_time": f"{estimated_read_time} min",
        },

        "contact": contact,

        "sections": section_info,

        "keywords": keyword_info,

        "resume_health": resume_health,

        "preview": preview,
    }
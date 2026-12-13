"""
Keyword Detector

Detects technical skills and technologies
present in a resume.

This module is later reused for:
- ATS Score
- JD Comparison
- Resume Tailoring
"""

import re

from app.analyzers.constants import TECHNOLOGY_KEYWORDS


def detect_keywords(text: str) -> list[str]:
    """
    Detect technology keywords in resume.

    Returns a sorted list of detected technologies.
    """

    text_lower = text.lower()

    found_keywords = []

    for keyword in TECHNOLOGY_KEYWORDS:

        pattern = rf"(?<![\w+#]){re.escape(keyword.lower())}(?![\w+#])"

        if re.search(pattern, text_lower):

            found_keywords.append(keyword)

    return sorted(found_keywords)


def keyword_statistics(keywords: list[str]) -> dict:
    """
    Generate keyword statistics.
    """

    return {
        "keyword_count": len(keywords),
        "keywords_found": keywords,
    }


def detect_missing_keywords(
    resume_keywords: list[str],
    required_keywords: list[str],
) -> list[str]:
    """
    Compare resume skills with job description skills.

    Example:

    Resume:
        Python
        React
        SQL

    JD:
        Python
        Docker
        AWS

    Missing:
        Docker
        AWS
    """

    resume_set = {
        keyword.lower()
        for keyword in resume_keywords
    }

    missing = []

    for keyword in required_keywords:

        if keyword.lower() not in resume_set:

            missing.append(keyword)

    return missing


def keyword_match_score(
    resume_keywords: list[str],
    required_keywords: list[str],
) -> float:
    """
    Calculate percentage match
    between resume and job description.
    """

    if not required_keywords:
        return 100.0

    missing = detect_missing_keywords(
        resume_keywords,
        required_keywords,
    )

    matched = len(required_keywords) - len(missing)

    score = (matched / len(required_keywords)) * 100

    return round(score, 2)
"""
Resume Health Analyzer

Calculates a health score for a resume
based on:

- Contact Information
- Resume Sections
- Resume Length
- Technical Keywords

Returns:
- Score
- Status
- Strengths
- Suggestions
"""

from app.analyzers.constants import (
    IDEAL_MIN_WORDS,
    IDEAL_MAX_WORDS,
    EMAIL_SCORE,
    PHONE_SCORE,
    LINKEDIN_SCORE,
    GITHUB_SCORE,
    SECTION_SCORE,
    WORD_COUNT_SCORE,
    MAX_SCORE,
    REQUIRED_SECTIONS,
)


def calculate_resume_health(
    contact: dict,
    detected_sections: list[str],
    word_count: int,
    keyword_count: int,
) -> dict:
    """
    Calculate resume health score.
    """

    score = 0

    strengths = []

    suggestions = []

    # ==========================================
    # Contact Information
    # ==========================================

    if contact.get("has_email"):
        score += EMAIL_SCORE
        strengths.append("Email address found")
    else:
        suggestions.append("Add a professional email address")

    if contact.get("has_phone"):
        score += PHONE_SCORE
        strengths.append("Phone number found")
    else:
        suggestions.append("Add a contact phone number")

    if contact.get("has_linkedin"):
        score += LINKEDIN_SCORE
        strengths.append("LinkedIn profile included")
    else:
        suggestions.append("Include your LinkedIn profile")

    if contact.get("has_github"):
        score += GITHUB_SCORE
        strengths.append("GitHub profile included")
    else:
        suggestions.append("Include your GitHub profile")

    # ==========================================
    # Required Sections
    # ==========================================

    for section in REQUIRED_SECTIONS:

        if section in detected_sections:

            score += SECTION_SCORE

        else:

            suggestions.append(f"Add a '{section}' section")

    if all(section in detected_sections for section in REQUIRED_SECTIONS):

        strengths.append("All important resume sections are present")

    # ==========================================
    # Resume Length
    # ==========================================

    if IDEAL_MIN_WORDS <= word_count <= IDEAL_MAX_WORDS:

        score += WORD_COUNT_SCORE

        strengths.append("Resume length is appropriate")

    elif word_count < IDEAL_MIN_WORDS:

        suggestions.append(
            f"Resume is short ({word_count} words). "
            f"Try adding more relevant details."
        )

    else:

        suggestions.append(
            f"Resume is lengthy ({word_count} words). "
            f"Consider making it more concise."
        )

    # ==========================================
    # Technical Skills
    # ==========================================

    if keyword_count >= 15:

        strengths.append(
            "Strong technical skill coverage"
        )

    elif keyword_count >= 8:

        strengths.append(
            "Good technical skill coverage"
        )

    else:

        suggestions.append(
            "Add more relevant technical skills"
        )

    # ==========================================
    # Score Limit
    # ==========================================

    score = min(score, MAX_SCORE)

    # ==========================================
    # Resume Status
    # ==========================================

    if score >= 90:

        status = "Excellent"

    elif score >= 75:

        status = "Very Good"

    elif score >= 60:

        status = "Good"

    elif score >= 40:

        status = "Needs Improvement"

    else:

        status = "Poor"

    return {

        "score": score,

        "status": status,

        "strengths": strengths,

        "suggestions": suggestions,
    }
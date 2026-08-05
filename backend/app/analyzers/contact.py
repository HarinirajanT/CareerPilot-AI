"""
Contact Information Detector

This module extracts and validates contact-related
information from resume text.

Returns:
- Email
- Phone
- LinkedIn
- GitHub
"""

import re


EMAIL_PATTERN = re.compile(
    r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"
)

PHONE_PATTERN = re.compile(
    r"(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{2,5}\)?[-.\s]?)?\d{3,5}[-.\s]?\d{4}"
)

LINKEDIN_PATTERN = re.compile(
    r"(linkedin\.com/in/[A-Za-z0-9_-]+)",
    re.IGNORECASE,
)

GITHUB_PATTERN = re.compile(
    r"(github\.com/[A-Za-z0-9_-]+)",
    re.IGNORECASE,
)


def detect_email(text: str) -> str | None:
    """
    Extract email address.
    """

    match = EMAIL_PATTERN.search(text)

    if match:
        return match.group()

    return None


def detect_phone(text: str) -> str | None:
    """
    Extract phone number.
    """

    match = PHONE_PATTERN.search(text)

    if match:
        phone = match.group().strip()

        # Remove duplicate spaces
        phone = " ".join(phone.split())

        return phone

    return None


def detect_linkedin(text: str) -> str | None:
    """
    Extract LinkedIn profile.
    """

    match = LINKEDIN_PATTERN.search(text)

    if match:
        return match.group()

    return None


def detect_github(text: str) -> str | None:
    """
    Extract GitHub profile.
    """

    match = GITHUB_PATTERN.search(text)

    if match:
        return match.group()

    return None


def analyze_contact(text: str) -> dict:
    """
    Analyze contact information.

    Returns structured contact data.
    """

    email = detect_email(text)

    phone = detect_phone(text)

    linkedin = detect_linkedin(text)

    github = detect_github(text)

    return {

        "email": email,

        "phone": phone,

        "linkedin": linkedin,

        "github": github,

        "has_email": email is not None,

        "has_phone": phone is not None,

        "has_linkedin": linkedin is not None,

        "has_github": github is not None,
    }
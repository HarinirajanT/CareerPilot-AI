"""
Section Detector

Detects standard resume sections using
multiple aliases.

Example:

Technical Skills
↓

Skills

Professional Experience
↓

Experience
"""

import re

from app.analyzers.constants import (
    SECTION_ALIASES,
    REQUIRED_SECTIONS,
)


def normalize_text(text: str) -> str:
    """
    Normalize text for easier matching.
    """

    return text.lower()


def detect_sections(text: str) -> list[str]:
    """
    Detect available sections in the resume.
    """

    text = normalize_text(text)

    detected_sections = []

    for standard_section, aliases in SECTION_ALIASES.items():

        for alias in aliases:

            # Match alias as a whole phrase
            pattern = rf"\b{re.escape(alias.lower())}\b"

            if re.search(pattern, text):

                detected_sections.append(standard_section)

                break

    return detected_sections


def detect_missing_sections(
    detected_sections: list[str],
) -> list[str]:
    """
    Find missing important sections.
    """

    missing = []

    for section in REQUIRED_SECTIONS:

        if section not in detected_sections:

            missing.append(section)

    return missing


def detect_extra_sections(
    detected_sections: list[str],
) -> list[str]:
    """
    Sections that are present but optional.
    """

    extra = []

    for section in detected_sections:

        if section not in REQUIRED_SECTIONS:

            extra.append(section)

    return extra


def section_statistics(
    detected_sections: list[str],
) -> dict:
    """
    Generate statistics about sections.
    """

    missing = detect_missing_sections(detected_sections)

    extra = detect_extra_sections(detected_sections)

    return {

        "total_detected": len(detected_sections),

        "detected_sections": detected_sections,

        "missing_sections": missing,

        "extra_sections": extra,
    }
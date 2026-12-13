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


def heading_candidates(text: str) -> set[str]:
    """
    Possible headings: a short line on its own, or the part before a colon.
    Words inside normal sentences are ignored.
    """

    candidates = set()

    for line in normalize_text(text).splitlines():
        head = line.split(":", 1)[0].strip(" \t-|•●▪*#")
        for part in re.split(r"\s*(?:&|/|\band\b)\s*", head):
            candidates.add(" ".join(part.split()))
        candidates.add(" ".join(head.split()))

    return candidates


def detect_sections(text: str) -> list[str]:
    """
    Detect available sections in the resume.
    """

    headings = heading_candidates(text)

    return [
        section
        for section, aliases in SECTION_ALIASES.items()
        if any(alias in headings for alias in aliases)
    ]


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
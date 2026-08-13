def normalize_skill(skill: str) -> str:
    """
    Normalize a skill for reliable comparison.
    """

    return (
        skill.lower()
        .strip()
        .replace(".js", "")
        .replace("-", " ")
    )


def match_skills(
    resume_skills: list[str],
    required_skills: list[str],
) -> dict:

    normalized_resume = {
        normalize_skill(skill)
        for skill in resume_skills
    }

    normalized_required = {
        normalize_skill(skill)
        for skill in required_skills
    }

    matching_skills = sorted(
        normalized_resume & normalized_required
    )

    missing_skills = sorted(
        normalized_required - normalized_resume
    )

    total_required = len(normalized_required)

    if total_required == 0:
        match_percentage = 0
    else:
        match_percentage = round(
            (len(matching_skills) / total_required) * 100
        )

    return {
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
        "match_percentage": match_percentage,
    }
ALIASES = {
    "react.js": "react", "reactjs": "react",
    "node.js": "node", "nodejs": "node",
    "next.js": "next", "nextjs": "next",
    "vue.js": "vue", "vuejs": "vue",
    "express.js": "express", "expressjs": "express",
    "postgres": "postgresql", "mongo": "mongodb",
    "rest apis": "rest api", "restful api": "rest api", "restful apis": "rest api",
    "js": "javascript", "ts": "typescript", "golang": "go", "k8s": "kubernetes",
    "amazon web services": "aws", "google cloud": "gcp", "google cloud platform": "gcp",
    "ml": "machine learning", "llms": "llm", "tailwind": "tailwind css",
}


def normalize_skill(skill: str) -> str:
    """Normalize a skill for reliable comparison."""
    cleaned = " ".join(skill.lower().replace("-", " ").replace("_", " ").split())
    return ALIASES.get(cleaned, cleaned)


def match_skills(resume_skills: list[str], required_skills: list[str]) -> dict:
    have = {normalize_skill(skill) for skill in resume_skills}
    # Keep the first spelling of each required skill for display.
    wanted: dict[str, str] = {}
    for skill in required_skills:
        wanted.setdefault(normalize_skill(skill), skill.strip())

    matching = sorted(name for key, name in wanted.items() if key in have)
    missing = sorted(name for key, name in wanted.items() if key not in have)
    percentage = round(len(matching) / len(wanted) * 100) if wanted else 0

    return {
        "matching_skills": matching,
        "missing_skills": missing,
        "match_percentage": percentage,
    }

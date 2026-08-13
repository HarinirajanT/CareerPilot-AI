from app.analyzers.job_matcher import match_skills


resume_skills = [
    "Python",
    "FastAPI",
    "React.js",
    "MongoDB",
]


required_skills = [
    "Python",
    "FastAPI",
    "PostgreSQL",
    "Docker",
]


result = match_skills(
    resume_skills,
    required_skills,
)


print("\nJOB MATCH RESULT:")
print(result)
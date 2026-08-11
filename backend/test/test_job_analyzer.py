from app.ai.job_analyzer import analyze_job_description


sample_job_description = """
Software Engineer

We are looking for a Software Engineer with experience
in Python, FastAPI, PostgreSQL, Docker and AWS.

Requirements:
- 2+ years of software development experience
- Strong Python programming skills
- Experience building REST APIs
- Experience with FastAPI
- PostgreSQL
- Docker

Responsibilities:
- Build scalable backend services
- Develop REST APIs
- Work with databases
- Deploy applications using cloud infrastructure
"""


result = analyze_job_description(
    sample_job_description
)

print("\nJOB DESCRIPTION ANALYSIS:")
print(result)
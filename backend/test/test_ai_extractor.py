from app.ai.resume_extractor import extract_resume_information


sample_resume = """
HARINI T

Software Engineer with experience in web development
and AI-powered applications.

Skills:
Python, Java, React, FastAPI, Node.js,
PostgreSQL, MongoDB, Docker

Experience:
Applied AI Implementation Specialist at DevRev

Education:
Bachelor of Engineering in Computer Science

Projects:
CareerPilot AI - AI powered resume analysis platform.

Certifications:
AWS Certified Cloud Practitioner
"""


result = extract_resume_information(sample_resume)

print("\nAI RESULT:")
print(result)
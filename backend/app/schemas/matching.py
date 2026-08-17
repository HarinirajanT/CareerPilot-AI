from pydantic import BaseModel


class JobMatchRequest(BaseModel):
    resume_skills: list[str]
    required_skills: list[str]


class JobMatchResponse(BaseModel):
    matching_skills: list[str]
    missing_skills: list[str]
    match_percentage: int

class JobDescriptionRequest(BaseModel):
    job_description: str
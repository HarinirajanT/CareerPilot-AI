from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class MatchRequest(BaseModel):
    resume_id: str
    job_description: str = Field(min_length=50, max_length=12000)


class MatchResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    resume_id: str
    job_title: str | None
    result: dict[str, Any]
    documents: dict[str, str]
    created_at: datetime

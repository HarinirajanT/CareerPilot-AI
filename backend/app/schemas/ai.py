"""Shapes the model's JSON must fit before the app trusts it."""

from typing import Any

from pydantic import BaseModel, field_validator


def _as_list(value: Any) -> list:
    if value is None:
        return []
    return value if isinstance(value, list) else [value]


class ResumeData(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    summary: str | None = None
    skills: list[str] = []
    experience: list[Any] = []
    education: list[Any] = []
    projects: list[Any] = []
    certifications: list[Any] = []

    @field_validator("skills", "experience", "education", "projects", "certifications", mode="before")
    @classmethod
    def lists(cls, value):
        return _as_list(value)


class JobData(BaseModel):
    job_title: str | None = None
    required_skills: list[str] = []
    preferred_skills: list[str] = []
    experience_required: Any = None
    education_required: Any = None
    responsibilities: list[Any] = []

    @field_validator("required_skills", "preferred_skills", "responsibilities", mode="before")
    @classmethod
    def lists(cls, value):
        return _as_list(value)

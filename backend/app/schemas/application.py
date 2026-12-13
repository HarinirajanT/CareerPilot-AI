from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

Status = Literal["saved", "applied", "interview", "offer", "rejected"]
DATE = r"^(\d{4}-\d{2}-\d{2})?$"


class _Link(BaseModel):
    @field_validator("link", check_fields=False)
    @classmethod
    def web_link(cls, value):
        # The link is shown as a clickable anchor, so only web addresses are allowed.
        if value and not value.lower().startswith(("http://", "https://")):
            raise ValueError("The link must start with http:// or https://")
        return value


class Details(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    jd: str = Field("", max_length=12000)
    location: str = Field("", max_length=150)
    contact_email: str = Field("", max_length=200)
    experience: str = Field("", max_length=50)
    follow_up: str = Field("", pattern=DATE)
    resume_id: str = Field("", max_length=64)


class FetchRequest(BaseModel):
    url: str = Field(min_length=8, max_length=1000)


class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=30, max_length=12000)
    resume_id: str = Field("", max_length=64)


class ApplicationCreate(_Link):
    model_config = ConfigDict(str_strip_whitespace=True)

    role: str = Field(min_length=1, max_length=150)
    company: str = Field("", max_length=150)
    link: str = Field("", max_length=1000)
    status: Status = "saved"
    deadline: str = Field("", pattern=DATE)
    applied_on: str = Field("", pattern=DATE)
    notes: str = Field("", max_length=4000)
    fit: int | None = Field(None, ge=0, le=100)
    match_id: str | None = Field(None, max_length=64)
    details: Details | None = None


class ApplicationUpdate(_Link):
    model_config = ConfigDict(str_strip_whitespace=True)

    role: str | None = Field(None, min_length=1, max_length=150)
    company: str | None = Field(None, max_length=150)
    link: str | None = Field(None, max_length=1000)
    status: Status | None = None
    deadline: str | None = Field(None, pattern=DATE)
    applied_on: str | None = Field(None, pattern=DATE)
    notes: str | None = Field(None, max_length=4000)
    fit: int | None = Field(None, ge=0, le=100)
    match_id: str | None = Field(None, max_length=64)
    details: Details | None = None


class ApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    role: str
    company: str
    link: str
    status: Status
    deadline: str
    applied_on: str
    notes: str
    fit: int | None
    match_id: str | None
    details: dict[str, str]

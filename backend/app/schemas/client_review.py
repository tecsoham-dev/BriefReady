from datetime import datetime
from typing import Any, Literal, Union

from pydantic import BaseModel, Field


class ClientAnswer(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    answer: str = Field(min_length=1, max_length=5000)


class ClientCorrection(BaseModel):
    requirement: str = Field(min_length=1, max_length=2000)
    corrected_requirement: str = Field(min_length=1, max_length=2000)
    reason: str = Field(default="", max_length=2000)


class ClientReviewSubmission(BaseModel):
    client_name: str = Field(default="Client", max_length=100)
    answers: list[ClientAnswer] = Field(default_factory=list)
    corrections: list[ClientCorrection] = Field(default_factory=list)
    comments: str = Field(default="", max_length=5000)


class ClientReviewLinkResponse(BaseModel):
    message: str
    review_id: str
    review_url: str
    status: Literal["pending"]
    expires_at: datetime


class PublicReviewPendingResponse(BaseModel):
    status: Literal["pending"]
    project_id: str
    project_title: str
    client_name: str
    project_overview: str
    confirmed: list[dict[str, Any]]
    unclear: list[dict[str, Any]]
    missing: list[dict[str, Any]]
    deliverables: list[str]
    clarification_questions: list[dict[str, Any]]
    expires_at: datetime


class PublicReviewSubmittedResponse(BaseModel):
    status: Literal["submitted"]
    message: str
    submitted_at: datetime | None = None


PublicReviewResponse = Union[
    PublicReviewPendingResponse,
    PublicReviewSubmittedResponse,
]


class ClientReviewSubmitResponse(BaseModel):
    message: str
    status: Literal["submitted"]
    submitted_at: datetime


class DeveloperReviewResponse(BaseModel):
    id: str
    project_id: str
    project_title: str
    client_name: str
    status: Literal["pending", "submitted", "expired"]
    answers: list[ClientAnswer]
    corrections: list[ClientCorrection]
    comments: str
    created_at: datetime
    expires_at: datetime
    submitted_at: datetime | None = None

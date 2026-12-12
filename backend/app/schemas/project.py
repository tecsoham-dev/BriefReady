from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


class ProjectAnalyzeRequest(BaseModel):
    project_title: str = Field(
        default="Untitled Project",
        max_length=120
    )
    original_request: str = Field(min_length=10)

    @field_validator("project_title")
    @classmethod
    def clean_title(cls, value):
        return value.strip() or "Untitled Project"


class ProjectStatusUpdate(BaseModel):
    status: Literal[
        "draft",
        "in_progress",
        "pending_client_review",
        "completed"
    ]


class ProjectResponse(BaseModel):
    id: str
    project_title: str
    original_request: str
    project_overview: str
    confirmed: list[dict[str, Any]]
    unclear: list[dict[str, Any]]
    missing: list[dict[str, Any]]
    deliverables: list[str]
    clarification_questions: list[dict[str, Any]]
    status: str
    created_at: datetime
    updated_at: datetime
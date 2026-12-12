from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


ProjectStatus = Literal[
    "draft",
    "in_progress",
    "pending_client_review",
    "changes_requested",
    "completed",
]


class ProjectAnalyzeRequest(BaseModel):
    project_title: str = Field(
        default="Untitled Project",
        max_length=120
    )
    client_name: str = Field(
        default="Client",
        max_length=120
    )
    original_request: str = Field(min_length=10)

    @field_validator("project_title")
    @classmethod
    def clean_title(cls, value):
        return value.strip() or "Untitled Project"

    @field_validator("client_name")
    @classmethod
    def clean_client_name(cls, value):
        return value.strip() or "Client"


class ProjectUpdateRequest(BaseModel):
    project_title: str | None = Field(
        default=None,
        min_length=1,
        max_length=120
    )
    original_request: str | None = Field(
        default=None,
        min_length=10
    )

    @field_validator("project_title")
    @classmethod
    def clean_title(cls, value):
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("Project title cannot be empty")
        return value

    @field_validator("original_request")
    @classmethod
    def clean_original_request(cls, value):
        if value is None:
            return value
        value = value.strip()
        if len(value) < 10:
            raise ValueError(
                "Original request must contain at least 10 characters"
            )
        return value


class ProjectStatusUpdate(BaseModel):
    status: ProjectStatus


class ProjectResponse(BaseModel):
    id: str
    project_title: str
    client_name: str
    original_request: str
    project_overview: str
    confirmed: list[dict[str, Any]]
    unclear: list[dict[str, Any]]
    missing: list[dict[str, Any]]
    deliverables: list[str]
    clarification_questions: list[dict[str, Any]]
    status: ProjectStatus
    created_at: datetime
    updated_at: datetime

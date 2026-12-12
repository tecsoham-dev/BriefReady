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
        max_length=120,
        description="Developer-facing project title."
    )
    client_name: str = Field(
        default="Client",
        max_length=120,
        description="Name of the client associated with this project."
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
    status: ProjectStatus = Field(
        description=(
            "Project status. The frontend derives its display progress "
            "from this value; the backend does not store a progress percentage."
        )
    )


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
    status: ProjectStatus = Field(
        description=(
            "Project status. The frontend derives display progress from "
            "this value; no progress percentage is returned by the backend."
        )
    )
    created_at: datetime
    updated_at: datetime

    model_config = {
        "json_schema_extra": {
            "example": {
                "id": "675a12345678901234567891",
                "project_title": "E-commerce Website",
                "client_name": "Olivia Sharma",
                "original_request": "I need an e-commerce website with product browsing and online payments.",
                "project_overview": "An e-commerce website for customers to browse and purchase products.",
                "confirmed": [
                    {
                        "requirement": "Product browsing",
                        "evidence": "product browsing"
                    }
                ],
                "unclear": [],
                "missing": [
                    {
                        "item": "Delivery timeline",
                        "why_needed": "To plan project milestones."
                    }
                ],
                "deliverables": [
                    "E-commerce website",
                    "Product catalogue",
                    "Checkout flow"
                ],
                "clarification_questions": [
                    {
                        "question": "Which payment methods should be supported?",
                        "priority": "High"
                    }
                ],
                "status": "draft",
                "created_at": "2026-12-12T10:00:00Z",
                "updated_at": "2026-12-12T10:00:00Z"
            }
        }
    }

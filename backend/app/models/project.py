from datetime import datetime, timezone
from bson import ObjectId


class Project:
    def __init__(
        self,
        developer_id,
        original_request,
        client_name="Client",
        project_overview="",
        confirmed=None,
        unclear=None,
        missing=None,
        deliverables=None,
        clarification_questions=None,
        status="draft",
        project_title="Untitled Project",
    ):
        self._id = ObjectId()
        self.developer_id = developer_id
        self.project_title = project_title.strip() or "Untitled Project"
        self.client_name = client_name.strip() or "Client"
        self.original_request = original_request

        self.project_overview = project_overview
        self.confirmed = confirmed if confirmed is not None else []
        self.unclear = unclear if unclear is not None else []
        self.missing = missing if missing is not None else []
        self.deliverables = deliverables if deliverables is not None else []
        self.clarification_questions = (
            clarification_questions
            if clarification_questions is not None else []
        )

        self.status = status

        self.created_at = datetime.now(timezone.utc)
        self.updated_at = datetime.now(timezone.utc)

    def to_dict(self):
        return {
            "_id": self._id,
            "developer_id": self.developer_id,
            "project_title": self.project_title,
            "client_name": self.client_name,
            "original_request": self.original_request,
            "project_overview": self.project_overview,
            "confirmed": self.confirmed,
            "unclear": self.unclear,
            "missing": self.missing,
            "deliverables": self.deliverables,
            "clarification_questions": self.clarification_questions,
            "status": self.status,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }
class Project:
    def __init__(
        self,
        developer_id,
        project_title,
        client_name,
        original_request,
        project_overview="",
        confirmed=None,
        unclear=None,
        missing=None,
        deliverables=None,
        clarification_questions=None,
        status="draft",
    ):
        self._id = ObjectId()

        # Project ownership
        self.developer_id = ObjectId(developer_id)

        # Project information
        self.project_title = project_title
        self.client_name = client_name
        self.original_request = original_request

        # AI-generated analysis
        self.project_overview = project_overview
        self.confirmed = confirmed or []
        self.unclear = unclear or []
        self.missing = missing or []
        self.deliverables = deliverables or []
        self.clarification_questions = clarification_questions or []

        # Project status
        self.status = status

        # Timestamps
        self.created_at = datetime.now(timezone.utc)
        self.updated_at = datetime.now(timezone.utc)

    def to_dict(self):
        return {
            "_id": self._id,
            "developer_id": self.developer_id,
            "project_title": self.project_title,
            "client_name": self.client_name,
            "original_request": self.original_request,
            "project_overview": self.project_overview,
            "confirmed": self.confirmed,
            "unclear": self.unclear,
            "missing": self.missing,
            "deliverables": self.deliverables,
            "clarification_questions": self.clarification_questions,
            "status": self.status,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }    
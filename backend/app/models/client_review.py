from datetime import datetime, timezone
from bson import ObjectId


class ClientReview:
    def __init__(
        self,
        project_id,
        developer_id,
        client_name,
        token_hash,
        answers=None,
        corrections=None,
        comments="",
        status="pending",
        expires_at=None,
    ):
        self._id = ObjectId()

        self.project_id = ObjectId(project_id)
        self.developer_id = ObjectId(developer_id)

        self.client_name = client_name
        self.token_hash = token_hash

        self.answers = answers or []
        self.corrections = corrections or []
        self.comments = comments

        self.status = status

        self.created_at = datetime.now(timezone.utc)
        self.expires_at = expires_at
        self.submitted_at = None

    def to_dict(self):
        return {
            "_id": self._id,
            "project_id": self.project_id,
            "developer_id": self.developer_id,
            "client_name": self.client_name,
            "token_hash": self.token_hash,
            "answers": self.answers,
            "corrections": self.corrections,
            "comments": self.comments,
            "status": self.status,
            "created_at": self.created_at,
            "expires_at": self.expires_at,
            "submitted_at": self.submitted_at,
        }
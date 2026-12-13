from datetime import datetime, timezone
from bson import ObjectId


class User:
    def __init__(self, name, email, password_hash, is_demo=False):
        self._id = ObjectId()

        self.name = name
        self.email = email.strip().lower()
        self.password_hash = password_hash
        self.is_demo = is_demo

        self.created_at = datetime.now(timezone.utc)
        self.updated_at = datetime.now(timezone.utc)

    def to_dict(self):
        return {
            "_id": self._id,
            "name": self.name,
            "email": self.email,
            "password_hash": self.password_hash,
            "is_demo": self.is_demo,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }
from datetime import datetime, timezone
from bson import ObjectId


class User:
    def __init__(self, name, email, password_hash):
        self._id = ObjectId()

        # User Information
        self.name = name
        self.email = email.strip().lower()
        self.password_hash = password_hash

        # Timestamps
        self.created_at = datetime.now(timezone.utc)
        self.updated_at = datetime.now(timezone.utc)

    def to_dict(self):
        return {
            "_id": self._id,
            "name": self.name,
            "email": self.email,
            "password_hash": self.password_hash,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }
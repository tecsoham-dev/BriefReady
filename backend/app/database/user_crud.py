from bson import ObjectId
from pymongo import ASCENDING

from app.database.connection import users_collection


# Ensure email addresses are unique
users_collection.create_index(
    [("email", ASCENDING)],
    unique=True
)


def create_user(user):
    """Save a new developer account."""
    return users_collection.insert_one(user.to_dict())


def get_user_by_email(email):
    """Find a developer using their normalized email."""
    email = email.strip().lower()

    return users_collection.find_one({
        "email": email
    })


def get_user_by_id(user_id):
    """Find a developer using their MongoDB ID."""
    if not ObjectId.is_valid(user_id):
        return None

    return users_collection.find_one({
        "_id": ObjectId(user_id)
    })
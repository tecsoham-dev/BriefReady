from bson import ObjectId
from pymongo import ASCENDING

from app.database.connection import users_collection


# Create unique email index
users_collection.create_index(
    [("email", ASCENDING)],
    unique=True,
)


def create_user(user):
    return users_collection.insert_one(user.to_dict())


def get_user_by_email(email):
    email = email.strip().lower()
    return users_collection.find_one({"email": email})


def get_user_by_id(user_id):
    return users_collection.find_one(
        {"_id": ObjectId(user_id)}
    )
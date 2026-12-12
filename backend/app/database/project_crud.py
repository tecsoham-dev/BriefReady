from datetime import datetime, timezone
from bson import ObjectId

from app.database.connection import briefs_collection


def create_project(project):
    """Save a project in the existing briefs collection."""
    return briefs_collection.insert_one(project.to_dict())


def get_all_projects(developer_id):
    """Get only projects belonging to a particular developer."""
    if not ObjectId.is_valid(developer_id):
        return []

    return list(
        briefs_collection.find({
            "developer_id": ObjectId(developer_id)
        }).sort("created_at", -1)
    )


def get_project_by_id(project_id, developer_id):
    """Get a project only if it belongs to the developer."""
    if not ObjectId.is_valid(project_id):
        return None

    if not ObjectId.is_valid(developer_id):
        return None

    return briefs_collection.find_one({
        "_id": ObjectId(project_id),
        "developer_id": ObjectId(developer_id)
    })


def update_project(project_id, developer_id, updated_data):
    """Update only a project owned by the developer."""
    if not ObjectId.is_valid(project_id):
        return None

    if not ObjectId.is_valid(developer_id):
        return None

    updated_data["updated_at"] = datetime.now(timezone.utc)

    return briefs_collection.update_one(
        {
            "_id": ObjectId(project_id),
            "developer_id": ObjectId(developer_id)
        },
        {
            "$set": updated_data
        }
    )


def delete_project(project_id, developer_id):
    """Delete only a project owned by the developer."""
    if not ObjectId.is_valid(project_id):
        return None

    if not ObjectId.is_valid(developer_id):
        return None

    return briefs_collection.delete_one({
        "_id": ObjectId(project_id),
        "developer_id": ObjectId(developer_id)
    })
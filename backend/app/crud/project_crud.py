from bson import ObjectId
from app.database.connection import briefs_collection


def create_project(project):
    return briefs_collection.insert_one(project.to_dict())


def get_all_projects(developer_id):
    return list(
        briefs_collection.find(
            {"developer_id": ObjectId(developer_id)}
        )
    )


def get_project_by_id(project_id, developer_id):
    return briefs_collection.find_one(
        {
            "_id": ObjectId(project_id),
            "developer_id": ObjectId(developer_id),
        }
    )


def update_project(project_id, developer_id, updated_data):
    return briefs_collection.update_one(
        {
            "_id": ObjectId(project_id),
            "developer_id": ObjectId(developer_id),
        },
        {"$set": updated_data},
    )


def delete_project(project_id, developer_id):
    return briefs_collection.delete_one(
        {
            "_id": ObjectId(project_id),
            "developer_id": ObjectId(developer_id),
        }
    )
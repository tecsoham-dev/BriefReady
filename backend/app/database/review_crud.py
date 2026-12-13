from bson import ObjectId

from app.database.connection import client_reviews_collection


def create_review(review):
    return client_reviews_collection.insert_one(review.to_dict())


def get_reviews_by_project(project_id, developer_id):
    return list(
        client_reviews_collection.find(
            {
                "project_id": ObjectId(project_id),
                "developer_id": ObjectId(developer_id),
            }
        )
    )


def update_review(review_id, developer_id, updated_data):
    return client_reviews_collection.update_one(
        {
            "_id": ObjectId(review_id),
            "developer_id": ObjectId(developer_id),
        },
        {
            "$set": updated_data,
        },
    )


def delete_review(review_id, developer_id):
    return client_reviews_collection.delete_one(
        {
            "_id": ObjectId(review_id),
            "developer_id": ObjectId(developer_id),
        }
    )
import os
import hashlib
import secrets

from datetime import datetime, timedelta, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pymongo.errors import PyMongoError

from app.database.connection import (
    briefs_collection,
    client_reviews_collection,
)
from app.database.project_crud import get_project_by_id
from app.schemas.client_review import (
    ClientReviewSubmission,
    ClientReviewLinkResponse,
    PublicReviewResponse,
    ClientReviewSubmitResponse,
    DeveloperReviewResponse,
)
from app.security.auth import get_current_user


# Three groups of endpoints:
# 1. Developer creates review links.
# 2. Client opens and submits reviews.
# 3. Developer retrieves client responses.

router = APIRouter(tags=["Client Reviews"])

public_router = APIRouter(
    prefix="/api/public/reviews",
    tags=["Public Client Reviews"]
)


REVIEW_EXPIRY_HOURS = 72

FRONTEND_BASE_URL = os.getenv(
    "FRONTEND_BASE_URL",
    "https://brief-ready-mu.vercel.app"
).rstrip("/")


# Create indexes when MongoDB is configured.
if client_reviews_collection is not None:
    client_reviews_collection.create_index(
        "token_hash",
        unique=True
    )

    client_reviews_collection.create_index(
        [
            ("developer_id", 1),
            ("created_at", -1)
        ]
    )


def hash_review_token(token: str) -> str:
    """Hash the raw client review token before storing it."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def get_review_by_token(token: str):
    """Find a review using its hashed token."""
    if not token or len(token) > 128:
        return None

    if client_reviews_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Client review database is unavailable."
        )

    return client_reviews_collection.find_one({
        "token_hash": hash_review_token(token)
    })


def check_database():
    if client_reviews_collection is None or briefs_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Client review database is unavailable."
        )


# ==================================================
# 1. DEVELOPER CREATES A REVIEW LINK
# ==================================================

@router.post(
    "/api/projects/{project_id}/review-link",
    response_model=ClientReviewLinkResponse
)
def create_review_link(
    project_id: str,
    current_user=Depends(get_current_user),
):
    check_database()

    # Confirm that this project belongs to the logged-in developer.
    project = get_project_by_id(
        project_id,
        str(current_user["_id"])
    )

    if project is None:
        raise HTTPException(
            status_code=404,
            detail="Project not found."
        )

    # Generate a secure, random token.
    raw_token = secrets.token_urlsafe(32)

    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(hours=REVIEW_EXPIRY_HOURS)

    review_document = {
        "_id": ObjectId(),
        "project_id": ObjectId(project_id),
        "developer_id": current_user["_id"],
        "token_hash": hash_review_token(raw_token),
        "status": "pending",
        "client_name": None,
        "answers": [],
        "corrections": [],
        "comments": "",
        "created_at": now,
        "expires_at": expires_at,
        "submitted_at": None,
    }

    try:
        result = client_reviews_collection.insert_one(
            review_document
        )

        # The raw token is included in the URL only.
        # Only its hash is stored in MongoDB.
        review_url = (
            f"{FRONTEND_BASE_URL}/client-review/{raw_token}"
        )

        return ClientReviewLinkResponse(
            message="Client review link created successfully.",
            review_id=str(result.inserted_id),
            review_url=review_url,
            status="pending",
            expires_at=expires_at,
        )

    except PyMongoError as error:
        print("Review link creation error:", type(error).__name__)
        raise HTTPException(
            status_code=503,
            detail="Unable to create the client review link."
        )


# ==================================================
# 2. CLIENT OPENS THE REVIEW LINK
# ==================================================

@public_router.get(
    "/{token}",
    response_model=PublicReviewResponse
)
def get_public_review(token: str):
    check_database()

    review = get_review_by_token(token)

    if review is None:
        raise HTTPException(
            status_code=404,
            detail="Review link not found."
        )

    now = datetime.now(timezone.utc)

    if review["status"] == "submitted":
        return {
            "status": "submitted",
            "message": "This review has already been submitted.",
            "submitted_at": review.get("submitted_at"),
        }

    if review["status"] != "pending":
        raise HTTPException(
            status_code=410,
            detail="This review link is no longer active."
        )

    if review["expires_at"] <= now:
        client_reviews_collection.update_one(
            {"_id": review["_id"], "status": "pending"},
            {"$set": {"status": "expired"}}
        )

        raise HTTPException(
            status_code=410,
            detail="This review link has expired."
        )

    # Fetch only the project associated with this review.
    project = briefs_collection.find_one({
        "_id": review["project_id"],
        "developer_id": review["developer_id"],
    })

    if project is None:
        raise HTTPException(
            status_code=404,
            detail="The associated project was not found."
        )

    # Never expose developer IDs, token hashes or internal fields.
    return {
        "status": "pending",
        "project_id": str(project["_id"]),
        "project_title": project.get(
            "project_title", "Untitled Project"
        ),
        "client_name": project.get("client_name", "Client"),
        "project_overview": project.get("project_overview", ""),
        "confirmed": project.get("confirmed", []),
        "unclear": project.get("unclear", []),
        "missing": project.get("missing", []),
        "deliverables": project.get("deliverables", []),
        "clarification_questions": project.get(
            "clarification_questions", []
        ),
        "expires_at": review["expires_at"],
    }


# ==================================================
# 3. CLIENT SUBMITS ANSWERS AND CORRECTIONS
# ==================================================

@public_router.post(
    "/{token}/submit",
    response_model=ClientReviewSubmitResponse
)
def submit_client_review(
    token: str,
    data: ClientReviewSubmission,
):
    check_database()

    review = get_review_by_token(token)

    if review is None:
        raise HTTPException(
            status_code=404,
            detail="Review link not found."
        )

    now = datetime.now(timezone.utc)

    if review["status"] != "pending":
        raise HTTPException(
            status_code=409,
            detail="This review has already been submitted or is inactive."
        )

    if review["expires_at"] <= now:
        client_reviews_collection.update_one(
            {"_id": review["_id"], "status": "pending"},
            {"$set": {"status": "expired"}}
        )

        raise HTTPException(
            status_code=410,
            detail="This review link has expired."
        )

    try:
        # Atomic update prevents a second submission.
        result = client_reviews_collection.update_one(
            {
                "_id": review["_id"],
                "status": "pending",
                "expires_at": {"$gt": now},
            },
            {
                "$set": {
                    "client_name": data.client_name,
                    "answers": [
                        item.model_dump()
                        for item in data.answers
                    ],
                    "corrections": [
                        item.model_dump()
                        for item in data.corrections
                    ],
                    "comments": data.comments,
                    "status": "submitted",
                    "submitted_at": now,
                }
            }
        )

        if result.modified_count != 1:
            raise HTTPException(
                status_code=409,
                detail=(
                    "This review could not be submitted. "
                    "It may have expired or already been submitted."
                )
            )

        return {
            "message": "Client review submitted successfully.",
            "status": "submitted",
            "submitted_at": now,
        }

    except HTTPException:
        raise

    except PyMongoError as error:
        print("Client review submission error:", type(error).__name__)
        raise HTTPException(
            status_code=503,
            detail="Unable to save client review."
        )


# ==================================================
# 4. DEVELOPER RETRIEVES ALL CLIENT REVIEWS
# ==================================================

@router.get(
    "/api/client-reviews",
    response_model=list[DeveloperReviewResponse]
)
def get_developer_reviews(
    current_user=Depends(get_current_user),
):
    check_database()

    try:
        reviews = list(
            client_reviews_collection.find({
                "developer_id": current_user["_id"]
            }).sort("created_at", -1)
        )

        response = []

        for review in reviews:
            project = briefs_collection.find_one({
                "_id": review["project_id"],
                "developer_id": current_user["_id"],
            })

            response.append({
                "id": str(review["_id"]),
                "project_id": str(review["project_id"]),
                "project_title": (
                    project.get("project_title", "Untitled Project")
                    if project else "Project unavailable"
                ),
                "client_name": (
                    review.get("client_name")
                    or (project.get("client_name", "Client") if project else "Client")
                ),
                "status": review["status"],
                "answers": review.get("answers", []),
                "corrections": review.get("corrections", []),
                "comments": review.get("comments", ""),
                "created_at": review["created_at"],
                "expires_at": review["expires_at"],
                "submitted_at": review.get("submitted_at"),
            })

        return response

    except PyMongoError as error:
        print("Review retrieval error:", type(error).__name__)
        raise HTTPException(
            status_code=503,
            detail="Unable to retrieve client reviews."
        )

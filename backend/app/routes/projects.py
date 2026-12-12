from fastapi import APIRouter, Depends, HTTPException
from pymongo.errors import PyMongoError

from app.database.project_crud import (
    create_project,
    get_all_projects,
    get_project_by_id,
    update_project,
)
from app.models.project import Project
from app.schemas.project import (
    ProjectAnalyzeRequest,
    ProjectUpdateRequest,
    ProjectStatusUpdate,
    ProjectResponse,
)
from app.security.auth import get_current_user, ensure_not_demo_user


router = APIRouter(
    prefix="/api/projects",
    tags=["Projects"]
)


def serialize_project(document):
    """Convert a MongoDB project into a safe API response."""
    return ProjectResponse(
        id=str(document["_id"]),
        project_title=document.get("project_title", "Untitled Project"),
        client_name=document.get("client_name", "Client"),
        original_request=document["original_request"],
        project_overview=document.get("project_overview", ""),
        confirmed=document.get("confirmed", []),
        unclear=document.get("unclear", []),
        missing=document.get("missing", []),
        deliverables=document.get("deliverables", []),
        clarification_questions=document.get(
            "clarification_questions", []
        ),
        status=document.get("status", "draft"),
        created_at=document["created_at"],
        updated_at=document["updated_at"],
    )


@router.post(
    "/analyze",
    response_model=ProjectResponse,
    status_code=201
)
def analyze_and_save_project(
    data: ProjectAnalyzeRequest,
    current_user=Depends(get_current_user),
):
    ensure_not_demo_user(current_user)

    from app.main import analyze_with_gemini

    original_request = data.original_request.strip()
    result = analyze_with_gemini(original_request)

    project = Project(
        developer_id=current_user["_id"],
        project_title=data.project_title,
        client_name=data.client_name,
        original_request=original_request,
        project_overview=result.project_overview,
        confirmed=[item.model_dump() for item in result.confirmed],
        unclear=[item.model_dump() for item in result.unclear],
        missing=[item.model_dump() for item in result.missing],
        deliverables=result.deliverables,
        clarification_questions=[
            item.model_dump()
            for item in result.clarification_questions
        ],
    )

    try:
        create_project(project)
        return serialize_project(project.to_dict())

    except PyMongoError as error:
        print("Project save error:", type(error).__name__)
        raise HTTPException(
            status_code=503,
            detail="Analysis completed, but saving the project failed."
        )


@router.get(
    "",
    response_model=list[ProjectResponse]
)
def list_projects(
    current_user=Depends(get_current_user),
):
    try:
        projects = get_all_projects(str(current_user["_id"]))
        return [serialize_project(project) for project in projects]

    except PyMongoError as error:
        print("Project retrieval error:", type(error).__name__)
        raise HTTPException(
            status_code=503,
            detail="Unable to retrieve projects."
        )


@router.get(
    "/{project_id}",
    response_model=ProjectResponse
)
def get_project(
    project_id: str,
    current_user=Depends(get_current_user),
):
    project = get_project_by_id(
        project_id,
        str(current_user["_id"])
    )

    if project is None:
        raise HTTPException(
            status_code=404,
            detail="Project not found."
        )

    return serialize_project(project)


@router.patch(
    "/{project_id}",
    response_model=ProjectResponse
)
def edit_project(
    project_id: str,
    data: ProjectUpdateRequest,
    current_user=Depends(get_current_user),
):
    ensure_not_demo_user(current_user)

    updates = data.model_dump(exclude_unset=True)
    updates = {
        key: value
        for key, value in updates.items()
        if value is not None
    }

    if not updates:
        raise HTTPException(
            status_code=422,
            detail="Provide project_title or original_request to update."
        )

    try:
        if "original_request" in updates:
            from app.main import analyze_with_gemini

            analysis = analyze_with_gemini(updates["original_request"])
            updates.update(analysis.model_dump())

        result = update_project(
            project_id,
            str(current_user["_id"]),
            updates
        )

        if result is None or result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Project not found."
            )

        updated_project = get_project_by_id(
            project_id,
            str(current_user["_id"])
        )

        if updated_project is None:
            raise HTTPException(
                status_code=404,
                detail="Project not found."
            )

        return serialize_project(updated_project)

    except HTTPException:
        raise

    except PyMongoError as error:
        print("Project update error:", type(error).__name__)
        raise HTTPException(
            status_code=503,
            detail="Unable to update project."
        )


@router.patch(
    "/{project_id}/status",
    response_model=ProjectResponse
)
def change_project_status(
    project_id: str,
    data: ProjectStatusUpdate,
    current_user=Depends(get_current_user),
):
    ensure_not_demo_user(current_user)

    try:
        result = update_project(
            project_id,
            str(current_user["_id"]),
            {"status": data.status}
        )

        if result is None or result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Project not found."
            )

        project = get_project_by_id(
            project_id,
            str(current_user["_id"])
        )

        if project is None:
            raise HTTPException(
                status_code=404,
                detail="Project not found."
            )

        return serialize_project(project)

    except HTTPException:
        raise

    except PyMongoError as error:
        print("Project status update error:", type(error).__name__)
        raise HTTPException(
            status_code=503,
            detail="Unable to update project status."
        )

from pymongo.errors import DuplicateKeyError

from fastapi import APIRouter, Depends, HTTPException, status

from app.database.user_crud import (
    create_user,
    get_user_by_email,
)
from app.models.user import User
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    PublicUser,
    AuthResponse,
)
from app.security.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)


router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def make_public_user(user):
    """Return safe user information without the password hash."""
    return PublicUser(
        id=str(user["_id"]),
        name=user["name"],
        email=user["email"],
        is_demo=user.get("is_demo", False),
        created_at=user["created_at"],
    )


@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(data: RegisterRequest):
    existing_user = get_user_by_email(data.email)

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    hashed_password = hash_password(data.password)

    new_user = User(
        name=data.name,
        email=data.email,
        password_hash=hashed_password,
    )

    try:
        create_user(new_user)

    except DuplicateKeyError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    user_data = new_user.to_dict()
    token = create_access_token(str(new_user._id))

    return AuthResponse(
        access_token=token,
        user=make_public_user(user_data),
    )


@router.post("/login", response_model=AuthResponse)
def login(data: LoginRequest):
    user = get_user_by_email(data.email)

    if user is None or not verify_password(
        data.password,
        user["password_hash"],
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )

    token = create_access_token(str(user["_id"]))

    return AuthResponse(
        access_token=token,
        user=make_public_user(user),
    )


@router.get("/me", response_model=PublicUser)
def get_my_account(
    current_user=Depends(get_current_user),
):
    return make_public_user(current_user)

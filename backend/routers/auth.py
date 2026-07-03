from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.database.dependencies import get_db
from backend.schemas.auth import (
    LoginRequest,
    RegisterRequest
)

from backend.security import (
    create_access_token,
    verify_password,
    hash_password
)

router = APIRouter()


@router.post("/login")
def login(
        credentials: LoginRequest,
        db: Session = Depends(get_db)
):

    result = db.execute(
        text("""
        SELECT *
        FROM ami.users
        WHERE email = :email
        """),
        {
            "email": credentials.email
        }
    )

    user = result.fetchone()

    if not user:
        return {
            "message": "Invalid email or password"
        }

    user = dict(user._mapping)

    if not verify_password(
            credentials.password,
            user["password_hash"]
    ):
        return {
            "message": "Invalid email or password"
        }

    token = create_access_token(
        {
            "sub": str(user["id"]),
            "email": user["email"],
            "role": user["role"]
        }
    )

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "role": user["role"]
        }
    }


@router.post("/register")
def register(
        user: RegisterRequest,
        db: Session = Depends(get_db)
):
    try:
        db.execute(
            text("""
            INSERT INTO ami.users
            (
                full_name,
                email,
                password_hash,
                role,
                status
            )
            VALUES
            (
                :full_name,
                :email,
                :password_hash,
                :role,
                :status
            )
            """),
            {
                "full_name": user.full_name,
                "email": user.email,
                "password_hash": hash_password(user.password),
                "role": user.role,
                "status": "Active"
            }
        )

        db.commit()

        return {
            "message": "User created successfully"
        }

    except Exception as e:
        return {
            "error": str(e)
        }
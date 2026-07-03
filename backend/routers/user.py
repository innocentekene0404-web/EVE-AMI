from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.database.dependencies import get_db
from backend.schemas.user import UserCreate

router = APIRouter()
from backend.security import admin_required

router = APIRouter()

@router.get("/users")
def get_users(
    db: Session = Depends(get_db),
    user=Depends(admin_required)
):
    result = db.execute(
        text("SELECT * FROM ami.users")
    )
    return [dict(row._mapping) for row in result]
@router.get("/users/{user_id}")
def get_user(
    user_id: int,
    db: Session = Depends(get_db)
):
    result = db.execute(
        text(
            "SELECT * FROM ami.users WHERE id = :id"
        ),
        {"id": user_id}
    )

    user = result.fetchone()

    if not user:
        return {"message": "User not found"}

    return dict(user._mapping)
@router.put("/users/{user_id}")
def update_user(
    user_id: int,
    user: UserCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        UPDATE ami.users
        SET
            full_name = :full_name,
            email = :email,
            phone = :phone,
            password_hash = :password_hash,
            role = :role,
            status = :status
        WHERE id = :id
        """),
        {
            **user.model_dump(),
            "id": user_id
        }
    )

    db.commit()

    return {"message": "User updated successfully"}
@router.post("/users")
def create_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        INSERT INTO ami.users
        (
            full_name,
            email,
            phone,
            password_hash,
            role,
            status
        )
        VALUES
        (
            :full_name,
            :email,
            :phone,
            :password_hash,
            :role,
            :status
        )
        """),
        user.model_dump()
    )

    db.commit()

    return {"message": "User created successfully"}
@router.put("/users/{user_id}")
def update_user(
    user_id: int,
    user: UserCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        UPDATE ami.users
        SET
            full_name = :full_name,
            email = :email,
            phone = :phone,
            password_hash = :password_hash,
            role = :role,
            status = :status
        WHERE id = :id
        """),
        {
            **user.model_dump(),
            "id": user_id
        }
    )

    db.commit()

    return {"message": "User updated successfully"}
@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db)
):
    db.execute(
        text(
            "DELETE FROM ami.users WHERE id = :id"
        ),
        {"id": user_id}
    )

    db.commit()

    return {"message": "User deleted successfully"}
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.database.dependencies import get_db
from backend.schemas.transformer import TransformerCreate

router = APIRouter()
@router.get("/transformers")
def get_transformers(db: Session = Depends(get_db)):
    result = db.execute(
        text("SELECT * FROM ami.transformers")
    )
    return [dict(row._mapping) for row in result]
@router.post("/transformers")
def create_transformer(
    transformer: TransformerCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        INSERT INTO ami.transformers
        (
            transformer_code,
            transformer_name,
            capacity_kva,
            feeder_name,
            location,
            status
        )
        VALUES
        (
            :transformer_code,
            :transformer_name,
            :capacity_kva,
            :feeder_name,
            :location,
            :status
        )
        """),
        transformer.model_dump()
    )

    db.commit()

    return {"message": "Transformer created successfully"}
@router.get("/transformers/{transformer_id}")
def get_transformer(
    transformer_id: int,
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT *
        FROM ami.transformers
        WHERE id = :id
        """),
        {"id": transformer_id}
    )

    transformer = result.fetchone()

    if not transformer:
        return {"message": "Transformer not found"}

    return dict(transformer._mapping)
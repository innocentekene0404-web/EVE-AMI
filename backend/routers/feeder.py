from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.database.dependencies import get_db
from backend.schemas.feeder import FeederCreate

router = APIRouter()


@router.get("/feeders")
def get_feeders(db: Session = Depends(get_db)):
    result = db.execute(text("SELECT * FROM ami.feeders"))
    return [dict(row._mapping) for row in result]


@router.post("/feeders")
def create_feeder(
    feeder: FeederCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        INSERT INTO ami.feeders
        (
            feeder_name,
            feeder_code,
            substation_name,
            voltage_level,
            status
        )
        VALUES
        (
            :feeder_name,
            :feeder_code,
            :substation_name,
            :voltage_level,
            :status
        )
        """),
        feeder.model_dump()
    )

    db.commit()

    return {"message": "Feeder created successfully"}


@router.get("/feeders/{feeder_id}")
def get_feeder(
    feeder_id: int,
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("SELECT * FROM ami.feeders WHERE id = :id"),
        {"id": feeder_id}
    )

    feeder = result.fetchone()

    if not feeder:
        return {"message": "Feeder not found"}

    return dict(feeder._mapping)


@router.put("/feeders/{feeder_id}")
def update_feeder(
    feeder_id: int,
    feeder: FeederCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        UPDATE ami.feeders
        SET
            feeder_name = :feeder_name,
            feeder_code = :feeder_code,
            substation_name = :substation_name,
            voltage_level = :voltage_level,
            status = :status
        WHERE id = :id
        """),
        {
            **feeder.model_dump(),
            "id": feeder_id
        }
    )

    db.commit()

    return {"message": "Feeder updated successfully"}


@router.delete("/feeders/{feeder_id}")
def delete_feeder(
    feeder_id: int,
    db: Session = Depends(get_db)
):
    db.execute(
        text("DELETE FROM ami.feeders WHERE id = :id"),
        {"id": feeder_id}
    )

    db.commit()

    return {"message": "Feeder deleted successfully"}
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.database.dependencies import get_db
from backend.schemas.reading import ReadingCreate

router = APIRouter()


@router.get("/readings")
def get_readings(db: Session = Depends(get_db)):
    result = db.execute(
        text("""
        SELECT
            r.*,
            m.meter_number
        FROM ami.readings r
        LEFT JOIN ami.meter m
            ON r.meter_id = m.id
        """)
    )

    return [dict(row._mapping) for row in result]


@router.post("/readings")
def create_reading(
    reading: ReadingCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        INSERT INTO ami.readings
        (
            meter_id,
            reading_timestamp,
            energy_kwh,
            voltage,
            current_a,
            power_factor,
            frequency
        )
        VALUES
        (
            :meter_id,
            :reading_timestamp,
            :energy_kwh,
            :voltage,
            :current_a,
            :power_factor,
            :frequency
        )
        """),
        reading.model_dump()
    )

    db.commit()

    return {"message": "Reading created successfully"}


@router.get("/readings/{reading_id}")
def get_reading(
    reading_id: int,
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT *
        FROM ami.readings
        WHERE id = :id
        """),
        {"id": reading_id}
    )

    reading = result.fetchone()

    if not reading:
        return {"message": "Reading not found"}

    return dict(reading._mapping)


@router.delete("/readings/{reading_id}")
def delete_reading(
    reading_id: int,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        DELETE FROM ami.readings
        WHERE id = :id
        """),
        {"id": reading_id}
    )

    db.commit()

    return {"message": "Reading deleted successfully"}
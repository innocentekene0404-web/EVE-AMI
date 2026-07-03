from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.database.dependencies import get_db
from backend.schemas.meter import MeterCreate

router = APIRouter()


# GET ALL METERS
@router.get("/meters")
def get_meters(db: Session = Depends(get_db)):
    result = db.execute(text("SELECT * FROM ami.meter"))
    return [dict(row._mapping) for row in result]


# GET ONE METER
@router.get("/meters/{meter_id}")
def get_meter(meter_id: int, db: Session = Depends(get_db)):
    result = db.execute(
        text("SELECT * FROM ami.meter WHERE id = :id"),
        {"id": meter_id}
    )

    meter = result.fetchone()

    if not meter:
        return {"message": "Meter not found"}

    return dict(meter._mapping)
@router.put("/meters/{meter_id}")
def update_meter(
    meter_id: int,
    meter: MeterCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        UPDATE ami.meter
        SET
            meter_number = :meter_number,
            serial_number = :serial_number,
            meter_type = :meter_type,
            meter_category = :meter_category,
            manufacturer = :manufacturer,
            status = :status
        WHERE id = :id
        """),
        {
            **meter.model_dump(),
            "id": meter_id
        }
    )

    db.commit()

    return {"message": "Meter updated successfully"}
@router.delete("/meters/{meter_id}")
def delete_meter(
    meter_id: int,
    db: Session = Depends(get_db)
):
    db.execute(
        text(
            "DELETE FROM ami.meter WHERE id = :id"
        ),
        {"id": meter_id}
    )

    db.commit()

    return {"message": "Meter deleted successfully"}
# CREATE METER
@router.post("/meters")
def create_meter(
    meter: MeterCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        INSERT INTO ami.meter
        (
            meter_number,
            serial_number,
            meter_type,
            meter_category,
            manufacturer,
            status
        )
        VALUES
        (
            :meter_number,
            :serial_number,
            :meter_type,
            :meter_category,
            :manufacturer,
            :status
        )
        """),
        meter.model_dump()
    )

    db.commit()

    return {"message": "Meter created successfully"}
@router.put("/meters/{meter_id}/assign/{customer_id}")
def assign_meter(
    meter_id: int,
    customer_id: int,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        UPDATE ami.meter
        SET customer_id = :customer_id
        WHERE id = :meter_id
        """),
        {
            "meter_id": meter_id,
            "customer_id": customer_id
        }
    )

    db.commit()

    return {"message": "Meter assigned successfully"}
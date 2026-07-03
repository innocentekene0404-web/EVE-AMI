from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.database.dependencies import get_db

router = APIRouter()


@router.get("/dashboard/summary")
def dashboard_summary(db: Session = Depends(get_db)):

    total_meters = db.execute(
        text("SELECT COUNT(*) AS total FROM ami.meter")
    ).scalar()

    total_customers = db.execute(
        text("SELECT COUNT(*) AS total FROM ami.customers")
    ).scalar()

    total_transformers = db.execute(
        text("SELECT COUNT(*) AS total FROM ami.transformers")
    ).scalar()

    total_readings = db.execute(
        text("SELECT COUNT(*) AS total FROM ami.meter_readings")
    ).scalar()

    return {
        "total_meters": total_meters,
        "total_customers": total_customers,
        "total_transformers": total_transformers,
        "total_readings": total_readings
    }
@router.get("/dashboard/total-energy")
def total_energy(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT
            ISNULL(SUM(energy_kwh), 0) AS total_energy
        FROM ami.readings
        """)
    )

    return dict(result.fetchone()._mapping)
@router.get("/dashboard/total-meters")
def total_meters(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT
            COUNT(*) AS total_meters
        FROM ami.meter
        """)
    )

    return dict(result.fetchone()._mapping)
@router.get("/dashboard/total-customers")
def total_customers(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT
            COUNT(*) AS total_customers
        FROM ami.customers
        """)
    )

    return dict(result.fetchone()._mapping)
@router.get("/dashboard/total-feeders")
def total_feeders(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT
            COUNT(*) AS total_feeders
        FROM ami.feeders
        """)
    )

    return dict(result.fetchone()._mapping)
@router.get("/dashboard/total-transformers")
def total_transformers(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT
            COUNT(*) AS total_transformers
        FROM ami.transformers
        """)
    )

    return dict(result.fetchone()._mapping)
@router.get("/dashboard/latest-readings")
def latest_readings(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT TOP 10
            r.id,
            r.reading_timestamp,
            r.energy_kwh,
            r.voltage,
            r.current_a,
            m.meter_number
        FROM ami.readings r
        LEFT JOIN ami.meter m
            ON r.meter_id = m.id
        ORDER BY r.reading_timestamp DESC
        """)
    )

    return [dict(row._mapping) for row in result]
@router.get("/dashboard/summary")
def dashboard_summary(
    db: Session = Depends(get_db)
):
    total_meters = db.execute(
        text("SELECT COUNT(*) AS total FROM ami.meter")
    ).scalar()

    total_customers = db.execute(
        text("SELECT COUNT(*) AS total FROM ami.customers")
    ).scalar()

    total_transformers = db.execute(
        text("SELECT COUNT(*) AS total FROM ami.transformers")
    ).scalar()

    total_feeders = db.execute(
        text("SELECT COUNT(*) AS total FROM ami.feeders")
    ).scalar()

    total_energy = db.execute(
        text("""
        SELECT ISNULL(SUM(energy_kwh), 0)
        FROM ami.readings
        """)
    ).scalar()

    return {
        "total_meters": total_meters,
        "total_customers": total_customers,
        "total_transformers": total_transformers,
        "total_feeders": total_feeders,
        "total_energy_kwh": float(total_energy)
    }
@router.get("/dashboard/energy-trend")
def energy_trend(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT
            CAST(reading_timestamp AS DATE) AS reading_date,
            SUM(energy_kwh) AS total_energy
        FROM ami.readings
        GROUP BY CAST(reading_timestamp AS DATE)
        ORDER BY reading_date
        """)
    )

    return [dict(row._mapping) for row in result]
@router.get("/dashboard/top-consumers")
def top_consumers(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT TOP 10
            c.customer_name,
            m.meter_number,
            SUM(r.energy_kwh) AS total_energy
        FROM ami.readings r
        LEFT JOIN ami.meter m
            ON r.meter_id = m.id
        LEFT JOIN ami.customers c
            ON m.customer_id = c.id
        GROUP BY
            c.customer_name,
            m.meter_number
        ORDER BY total_energy DESC
        """)
    )

    return [dict(row._mapping) for row in result]
@router.get("/dashboard/latest-readings")
def latest_readings(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT TOP 10
            r.id,
            r.reading_timestamp,
            r.energy_kwh,
            r.voltage,
            r.current_a,
            m.meter_number
        FROM ami.readings r
        LEFT JOIN ami.meter m
            ON r.meter_id = m.id
        ORDER BY r.reading_timestamp DESC
        """)
    )

    return [dict(row._mapping) for row in result]
@router.get("/dashboard/meter-status")
def meter_status(
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
        SELECT
            m.meter_number,
            s.status,
            s.last_seen
        FROM ami.meter_status s
        LEFT JOIN ami.meter m
            ON s.meter_id = m.id
        """)
    )

    return [dict(row._mapping) for row in result]
@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db)
):
    summary = {
        "total_meters":
            db.execute(
                text("SELECT COUNT(*) FROM ami.meter")
            ).scalar(),

        "total_customers":
            db.execute(
                text("SELECT COUNT(*) FROM ami.customers")
            ).scalar(),

        "total_transformers":
            db.execute(
                text("SELECT COUNT(*) FROM ami.transformers")
            ).scalar(),

        "total_readings":
            db.execute(
                text("SELECT COUNT(*) FROM ami.readings")
            ).scalar()
    }

    return summary
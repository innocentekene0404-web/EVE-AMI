from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text


from backend.database.dependencies import get_db

router = APIRouter()


@router.get("/network/hierarchy")
def get_network_hierarchy(
    db: Session = Depends(get_db)
):
    try:
        result = db.execute(
            text("""
            SELECT
                f.feeder_name,
                t.transformer_name,
                c.customer_name,
                m.meter_number
            FROM ami.feeders f
            LEFT JOIN ami.transformers t
                ON t.feeder_name = f.feeder_name
            LEFT JOIN ami.meter m
                ON m.transformer_id = t.id
            LEFT JOIN ami.customers c
                ON c.id = m.customer_id
            ORDER BY
                f.feeder_name,
                t.transformer_name,
                c.customer_name
            """)
        )

        return [dict(row._mapping) for row in result]

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
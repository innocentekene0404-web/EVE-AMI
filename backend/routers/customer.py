from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.database.dependencies import get_db
from backend.schemas.customer import CustomerCreate

router = APIRouter()
@router.get("/customers")
def get_customers(db: Session = Depends(get_db)):
    result = db.execute(
        text("SELECT * FROM ami.customers")
    )

    return [dict(row._mapping) for row in result]
@router.post("/customers")
def create_customer(
    customer: CustomerCreate,
    db: Session = Depends(get_db)
):
    db.execute(
        text("""
        INSERT INTO ami.customers
        (
            account_number,
            customer_name,
            phone,
            email,
            address,
            tariff_class,
            status
        )
        VALUES
        (
            :account_number,
            :customer_name,
            :phone,
            :email,
            :address,
            :tariff_class,
            :status
        )
        """),
        customer.model_dump()
    )

    db.commit()

    return {"message": "Customer created successfully"}
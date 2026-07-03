from pydantic import BaseModel


class CustomerCreate(BaseModel):
    account_number: str
    customer_name: str
    phone: str
    email: str | None = None
    address: str | None = None
    tariff_class: str
    status: str
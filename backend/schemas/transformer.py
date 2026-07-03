from pydantic import BaseModel


class TransformerCreate(BaseModel):
    transformer_code: str
    transformer_name: str
    capacity_kva: float
    feeder_name: str
    location: str
    status: str
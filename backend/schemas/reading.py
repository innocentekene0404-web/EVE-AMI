from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ReadingCreate(BaseModel):
    meter_id: int
    reading_timestamp: datetime
    energy_kwh: float
    voltage: Optional[float] = None
    current_a: Optional[float] = None
    power_factor: Optional[float] = None
    frequency: Optional[float] = None


class ReadingResponse(ReadingCreate):
    id: int

    class Config:
        from_attributes = True
from pydantic import BaseModel

class MeterCreate(BaseModel):
    meter_number: str
    serial_number: str
    meter_type: str
    meter_category: str
    manufacturer: str
    status: str
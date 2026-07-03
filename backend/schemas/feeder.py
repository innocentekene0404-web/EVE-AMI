from pydantic import BaseModel

class FeederCreate(BaseModel):
    feeder_name: str
    feeder_code: str
    substation_name: str
    voltage_level: str
    status: str
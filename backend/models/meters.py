from sqlalchemy import Column, Integer, String
from backend.database.connection import Base


class Meter(Base):
    __tablename__ = "meter"
    __table_args__ = {"schema": "ami"}

    id = Column(Integer, primary_key=True, index=True)
    meter_number = Column(String(50), unique=True, nullable=False)
    serial_number = Column(String(100), unique=True, nullable=False)
    meter_type = Column(String(50), nullable=False)
    meter_category = Column(String(50), nullable=False)
    manufacturer = Column(String(100), nullable=False)
    firmware_version = Column(String(50))
    transformer_id = Column(Integer)
    feeder_id = Column(Integer)
    installation_date = Column(String)
    status = Column(String(30), nullable=False)
from sqlalchemy import Column, Integer, DateTime, Numeric, ForeignKey
from backend.database.database import Base


class Reading(Base):
    __tablename__ = "readings"
    __table_args__ = {"schema": "ami"}

    id = Column(Integer, primary_key=True, index=True)
    meter_id = Column(Integer, ForeignKey("ami.meter.id"))
    reading_timestamp = Column(DateTime, nullable=False)
    energy_kwh = Column(Numeric(18, 3), nullable=False)
    voltage = Column(Numeric(10, 2))
    current_a = Column(Numeric(10, 2))
    power_factor = Column(Numeric(10, 2))
    frequency = Column(Numeric(10, 2))
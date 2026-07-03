from connection import engine
from sqlalchemy import text

with engine.begin() as conn:
    conn.execute(
        text("""
        INSERT INTO ami.meter
        (
            meter_number,
            serial_number,
            meter_type,
            meter_category,
            manufacturer,
            status
        )
        VALUES
        (
            'EVE002',
            'SN002',
            'Single Phase',
            'AMI',
            'EVE Electric',
            'Active'
        )
        """)
    )

print("Meter inserted successfully!")
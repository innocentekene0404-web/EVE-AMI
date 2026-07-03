from connection import engine
from sqlalchemy import text

with engine.connect() as conn:
    result = conn.execute(text("SELECT * FROM ami.meter"))

    for row in result:
        print(row)
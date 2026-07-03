from fastapi import FastAPI
from backend.routers import meter
from backend.routers import user
from backend.routers import customer
from backend.routers import transformer
from backend.routers import feeder
from backend.routers import reading
from backend.routers import dashboard
from backend.routers import auth
from backend.routers import network

app = FastAPI(
    title="EVE AMI Platform"
)

app.include_router(meter.router)
app.include_router(user.router)
app.include_router(customer.router)
app.include_router(transformer.router)
app.include_router(feeder.router)
app.include_router(reading.router)
app.include_router(dashboard.router)
app.include_router(auth.router)
app.include_router(network.router)

@app.get("/")
def home():
    return {
        "system": "EVE AMI Platform",
        "status": "Running"
    }
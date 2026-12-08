from fastapi import APIRouter

from app.api import (
    admin,
    alerts,
    analytics,
    auth,
    crops,
    devices,
    farms,
    fields,
    irrigation,
    sensors,
    weather,
)

api_router = APIRouter(prefix="/api")

api_router.include_router(auth.router)
api_router.include_router(admin.router)
api_router.include_router(farms.router)
api_router.include_router(fields.router)
api_router.include_router(crops.router)
api_router.include_router(devices.router)
api_router.include_router(sensors.router)
api_router.include_router(irrigation.router)
api_router.include_router(analytics.router)
api_router.include_router(alerts.router)
api_router.include_router(weather.router)


@api_router.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "agriflow-smart-irrigation-api"}

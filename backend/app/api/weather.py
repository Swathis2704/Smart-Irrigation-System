from fastapi import APIRouter, Depends, Query

from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/weather", tags=["Weather"])

# Phase 3 serves structured demo weather baselines labeled is_demo_data=True;
# live external OpenWeather integration and decision engine rules arrive in Phase 4.
DEMO_WEATHER_CATALOG = {
    "thanjavur": {
        "location": "Thanjavur, Tamil Nadu",
        "temp_c": 31.0,
        "humidity_pct": 68.0,
        "wind_kmh": 14.0,
        "condition": "Partly Cloudy",
        "rain_probability_pct": 75.0,
        "expected_rainfall_mm": 12.0,
        "recommendation": (
            "Hold scheduled afternoon irrigation for Groundnut because expected rainfall (12 mm) "
            "satisfies daily ET demand."
        ),
        "is_demo_data": True,
        "forecast": [
            {"day": "Mon", "high": 32, "low": 25, "rain_pct": 75, "rain_mm": 12, "condition": "Showers"},
            {"day": "Tue", "high": 30, "low": 24, "rain_pct": 60, "rain_mm": 7, "condition": "Scattered Rain"},
            {"day": "Wed", "high": 33, "low": 25, "rain_pct": 20, "rain_mm": 1, "condition": "Partly Sunny"},
            {"day": "Thu", "high": 34, "low": 26, "rain_pct": 10, "rain_mm": 0, "condition": "Clear"},
            {"day": "Fri", "high": 33, "low": 25, "rain_pct": 15, "rain_mm": 0, "condition": "Warm Breeze"},
        ],
    },
    "erode": {
        "location": "Erode, Tamil Nadu",
        "temp_c": 33.0,
        "humidity_pct": 54.0,
        "wind_kmh": 11.0,
        "condition": "Sunny & Dry",
        "rain_probability_pct": 15.0,
        "expected_rainfall_mm": 0.0,
        "recommendation": (
            "Low rain probability (15%). Proceed with scheduled Banana drip irrigation while capping runtime."
        ),
        "is_demo_data": True,
        "forecast": [
            {"day": "Mon", "high": 33, "low": 23, "rain_pct": 15, "rain_mm": 0, "condition": "Sunny"},
            {"day": "Tue", "high": 34, "low": 24, "rain_pct": 10, "rain_mm": 0, "condition": "Clear"},
            {"day": "Wed", "high": 34, "low": 24, "rain_pct": 20, "rain_mm": 2, "condition": "Partly Cloudy"},
            {"day": "Thu", "high": 32, "low": 23, "rain_pct": 35, "rain_mm": 4, "condition": "Breezy"},
            {"day": "Fri", "high": 31, "low": 22, "rain_pct": 45, "rain_mm": 6, "condition": "Light Rain"},
        ],
    },
}


def _resolve_weather(location: str):
    key = "erode" if "erode" in location.lower() else "thanjavur"
    return DEMO_WEATHER_CATALOG[key]


@router.get("/current")
def get_current_weather(
    location: str = Query(default="Thanjavur, Tamil Nadu"),
    _current_user: User = Depends(get_current_user),
):
    data = _resolve_weather(location)
    return {k: v for k, v in data.items() if k != "forecast"}


@router.get("/forecast")
def get_weather_forecast(
    location: str = Query(default="Thanjavur, Tamil Nadu"),
    _current_user: User = Depends(get_current_user),
):
    return _resolve_weather(location)

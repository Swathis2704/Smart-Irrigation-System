from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator


class FarmCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=150)
    location: str = Field(..., min_length=3, max_length=180)
    area_acres: float = Field(..., gt=0, le=100000)
    soil_type: str = Field(..., min_length=2, max_length=60)
    irrigation_method: str = Field(..., min_length=2, max_length=80)
    water_source: str = Field(..., min_length=3, max_length=180)
    gps_lat: str = Field(..., min_length=1, max_length=32)
    gps_lng: str = Field(..., min_length=1, max_length=32)

    @model_validator(mode="after")
    def validate_gps(self):
        try:
            lat = float(self.gps_lat)
            lng = float(self.gps_lng)
        except ValueError as exc:
            raise ValueError("GPS latitude and longitude must be numeric.") from exc
        if not (-90 <= lat <= 90 and -180 <= lng <= 180):
            raise ValueError("GPS coordinates out of valid range (-90..90, -180..180).")
        return self


class FarmUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=3, max_length=150)
    location: Optional[str] = Field(default=None, min_length=3, max_length=180)
    area_acres: Optional[float] = Field(default=None, gt=0, le=100000)
    soil_type: Optional[str] = Field(default=None, min_length=2, max_length=60)
    irrigation_method: Optional[str] = Field(default=None, min_length=2, max_length=80)
    water_source: Optional[str] = Field(default=None, min_length=3, max_length=180)
    gps_lat: Optional[str] = Field(default=None, min_length=1, max_length=32)
    gps_lng: Optional[str] = Field(default=None, min_length=1, max_length=32)


class FarmOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    owner_id: int
    name: str
    location: str
    area_acres: float
    soil_type: str
    irrigation_method: str
    water_source: str
    gps_lat: str
    gps_lng: str
    created_at: datetime
    updated_at: datetime


class CropBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    category: str = Field(default="Cereal", min_length=2, max_length=60)
    growth_stage: str = Field(default="Vegetative / Tillering", min_length=2, max_length=80)
    min_threshold: float = Field(..., ge=5, le=95)
    target_min: float = Field(..., ge=5, le=95)
    target_max: float = Field(..., ge=5, le=98)
    max_threshold: float = Field(..., ge=10, le=99)
    preferred_soil: str = Field(default="Loamy", max_length=100)
    water_need_mm_per_day: str = Field(default="4.5–6.0 mm/day", max_length=60)
    notes: Optional[str] = None

    @model_validator(mode="after")
    def check_thresholds(self):
        if not (self.min_threshold < self.target_min < self.target_max < self.max_threshold):
            raise ValueError(
                "Thresholds must satisfy min_threshold < target_min < target_max < max_threshold."
            )
        return self


class CropCreate(CropBase):
    pass


class CropUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    category: Optional[str] = Field(default=None, min_length=2, max_length=60)
    growth_stage: Optional[str] = Field(default=None, min_length=2, max_length=80)
    min_threshold: Optional[float] = Field(default=None, ge=5, le=95)
    target_min: Optional[float] = Field(default=None, ge=5, le=95)
    target_max: Optional[float] = Field(default=None, ge=5, le=98)
    max_threshold: Optional[float] = Field(default=None, ge=10, le=99)
    preferred_soil: Optional[str] = Field(default=None, max_length=100)
    water_need_mm_per_day: Optional[str] = Field(default=None, max_length=60)
    notes: Optional[str] = None


class CropOut(CropBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class FieldCreate(BaseModel):
    farm_id: int
    crop_id: Optional[int] = None
    zone_label: str = Field(..., min_length=2, max_length=40)
    field_name: str = Field(..., min_length=3, max_length=150)
    area_acres: float = Field(..., gt=0, le=100000)
    soil_type: str = Field(..., min_length=2, max_length=60)
    growth_stage: str = Field(..., min_length=2, max_length=80)
    min_threshold: float = Field(..., ge=5, le=95)
    target_min: float = Field(..., ge=5, le=95)
    target_max: float = Field(..., ge=5, le=98)
    max_threshold: float = Field(..., ge=10, le=99)
    mode: Literal["AUTO", "MANUAL"] = "AUTO"
    priority: int = Field(default=1, ge=1, le=5)

    @model_validator(mode="after")
    def check_thresholds(self):
        if not (self.min_threshold < self.target_min < self.target_max <= self.max_threshold):
            raise ValueError(
                "Thresholds must satisfy min_threshold < target_min < target_max <= max_threshold."
            )
        return self


class FieldUpdate(BaseModel):
    farm_id: Optional[int] = None
    crop_id: Optional[int] = None
    zone_label: Optional[str] = Field(default=None, min_length=2, max_length=40)
    field_name: Optional[str] = Field(default=None, min_length=3, max_length=150)
    area_acres: Optional[float] = Field(default=None, gt=0, le=100000)
    soil_type: Optional[str] = Field(default=None, min_length=2, max_length=60)
    growth_stage: Optional[str] = Field(default=None, min_length=2, max_length=80)
    min_threshold: Optional[float] = Field(default=None, ge=5, le=95)
    target_min: Optional[float] = Field(default=None, ge=5, le=95)
    target_max: Optional[float] = Field(default=None, ge=5, le=98)
    max_threshold: Optional[float] = Field(default=None, ge=10, le=99)
    mode: Optional[Literal["AUTO", "MANUAL"]] = None
    priority: Optional[int] = Field(default=None, ge=1, le=5)


class FieldOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    farm_id: int
    crop_id: Optional[int] = None
    crop_name: Optional[str] = None
    zone_label: str
    field_name: str
    area_acres: float
    soil_type: str
    growth_stage: str
    min_threshold: float
    target_min: float
    target_max: float
    max_threshold: float
    mode: str
    priority: int
    latest_moisture_pct: float
    pump_state: str
    device_uid: Optional[str] = None
    created_at: datetime
    updated_at: datetime

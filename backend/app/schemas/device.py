from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator


class DeviceRegister(BaseModel):
    device_uid: str = Field(..., min_length=4, max_length=64)
    name: str = Field(..., min_length=3, max_length=120)
    farm_id: int
    field_id: Optional[int] = None
    firmware_version: str = Field(default="v1.4.2-offline", max_length=40)
    power_source: str = Field(default="Solar + 12V LiFePO4", max_length=80)
    dry_ref_adc: int = Field(default=3150, ge=500, le=4095)
    wet_ref_adc: int = Field(default=1320, ge=100, le=4000)

    @model_validator(mode="after")
    def check_calibration(self):
        if self.dry_ref_adc <= self.wet_ref_adc:
            raise ValueError("dry_ref_adc must be greater than wet_ref_adc.")
        return self


class DeviceUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=3, max_length=120)
    field_id: Optional[int] = None
    firmware_version: Optional[str] = Field(default=None, max_length=40)
    power_source: Optional[str] = Field(default=None, max_length=80)
    is_online: Optional[bool] = None
    dry_ref_adc: Optional[int] = Field(default=None, ge=500, le=4095)
    wet_ref_adc: Optional[int] = Field(default=None, ge=100, le=4000)


class DeviceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    device_uid: str
    name: str
    farm_id: Optional[int] = None
    field_id: Optional[int] = None
    is_online: bool
    offline_safe_active: bool
    firmware_version: str
    power_source: str
    battery_pct: int
    last_seen_at: Optional[datetime] = None
    last_sync_at: Optional[datetime] = None
    dry_ref_adc: int = 3150
    wet_ref_adc: int = 1320
    created_at: datetime


class SensorReadingCreate(BaseModel):
    field_id: int
    device_id: Optional[int] = None
    soil_moisture_pct: float = Field(..., ge=0, le=100)
    raw_moisture_adc: Optional[int] = Field(default=None, ge=0, le=4095)
    temperature_c: Optional[float] = Field(default=None, ge=-20, le=70)
    humidity_pct: Optional[float] = Field(default=None, ge=0, le=100)
    rain_detected: bool = False
    tank_level_pct: Optional[float] = Field(default=None, ge=0, le=100)
    flow_rate_lpm: float = Field(default=0.0, ge=0, le=500)
    is_demo_data: bool = True


class SensorReadingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    field_id: int
    device_id: Optional[int] = None
    soil_moisture_pct: float
    raw_moisture_adc: Optional[int] = None
    temperature_c: Optional[float] = None
    humidity_pct: Optional[float] = None
    rain_detected: bool
    tank_level_pct: Optional[float] = None
    flow_rate_lpm: float
    is_demo_data: bool
    recorded_at: datetime

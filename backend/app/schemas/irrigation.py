from datetime import date, datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


class IrrigationStartRequest(BaseModel):
    field_id: int
    reason: str = Field(
        default="Manual irrigation start confirmed by operator.",
        min_length=3,
        max_length=300,
    )
    confirmed: bool = Field(default=True)


class IrrigationStopRequest(BaseModel):
    field_id: Optional[int] = None  # None = emergency stop all owned active pumps
    reason: str = Field(
        default="Pump stopped by operator.",
        min_length=3,
        max_length=300,
    )


class IrrigationModeRequest(BaseModel):
    field_id: int
    mode: Literal["AUTO", "MANUAL"]


class IrrigationStatusOut(BaseModel):
    field_id: int
    zone_label: str
    field_name: str
    pump_status: str
    mode: str
    flow_rate_lpm: float
    latest_moisture_pct: float
    decision_reason: Optional[str] = None
    max_runtime_mins: int
    max_session_litres: float
    low_tank_cutoff_pct: float
    is_demo_data: bool = True


class IrrigationLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    field_id: int
    mode: str
    action: str
    reason: str
    duration_mins: int
    litres_used: float
    is_demo_data: bool
    logged_at: datetime


class ScheduleCreate(BaseModel):
    field_id: int
    frequency: str = Field(default="Daily", min_length=2, max_length=80)
    start_time: str = Field(..., pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    duration_mins: int = Field(..., ge=5, le=120)
    priority: int = Field(default=1, ge=1, le=5)
    is_active: bool = True


class ScheduleUpdate(BaseModel):
    frequency: Optional[str] = Field(default=None, min_length=2, max_length=80)
    start_time: Optional[str] = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    duration_mins: Optional[int] = Field(default=None, ge=5, le=120)
    priority: Optional[int] = Field(default=None, ge=1, le=5)
    is_active: Optional[bool] = None


class ScheduleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    field_id: int
    frequency: str
    start_time: str
    duration_mins: int
    priority: int
    is_active: bool
    created_at: datetime


class AlertOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    field_id: Optional[int] = None
    severity: str
    category: str
    title: str
    detail: str
    is_read: bool
    created_at: datetime


class AlertReadUpdate(BaseModel):
    is_read: bool = True


class WaterUsageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    field_id: int
    usage_date: date
    mode: str
    duration_mins: int
    litres_used: float
    avg_flow_lpm: float
    baseline_litres: Optional[float] = None
    notes: Optional[str] = None

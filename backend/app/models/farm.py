from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base
from app.models.mixins import TimestampMixin

if TYPE_CHECKING:
    from app.models.device import Device, SensorReading
    from app.models.irrigation import (
        Alert,
        IrrigationLog,
        IrrigationSchedule,
        IrrigationSetting,
        PumpStatus,
        WaterUsage,
    )
    from app.models.user import User


class Crop(TimestampMixin, Base):
    __tablename__ = "crops"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    category: Mapped[str] = mapped_column(String(60), default="Cereal", nullable=False)
    growth_stage: Mapped[str] = mapped_column(
        String(80), default="Vegetative / Tillering", nullable=False
    )
    min_threshold: Mapped[float] = mapped_column(Float, nullable=False)
    target_min: Mapped[float] = mapped_column(Float, nullable=False)
    target_max: Mapped[float] = mapped_column(Float, nullable=False)
    max_threshold: Mapped[float] = mapped_column(Float, nullable=False)
    preferred_soil: Mapped[str] = mapped_column(String(100), default="Loamy", nullable=False)
    water_need_mm_per_day: Mapped[str] = mapped_column(
        String(60), default="4.5–6.0 mm/day", nullable=False
    )
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    growth_stages: Mapped[List["CropGrowthStage"]] = relationship(
        back_populates="crop", cascade="all, delete-orphan"
    )
    fields: Mapped[List["Field"]] = relationship(back_populates="crop")


class CropGrowthStage(TimestampMixin, Base):
    __tablename__ = "crop_growth_stages"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    crop_id: Mapped[int] = mapped_column(
        ForeignKey("crops.id", ondelete="CASCADE"), nullable=False, index=True
    )
    stage_name: Mapped[str] = mapped_column(String(80), nullable=False)
    min_moisture_pct: Mapped[float] = mapped_column(Float, nullable=False)
    target_min_pct: Mapped[float] = mapped_column(Float, nullable=False)
    target_max_pct: Mapped[float] = mapped_column(Float, nullable=False)
    daily_water_mm: Mapped[float] = mapped_column(Float, default=5.0, nullable=False)

    crop: Mapped["Crop"] = relationship(back_populates="growth_stages")


class Farm(TimestampMixin, Base):
    __tablename__ = "farms"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    owner_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    location: Mapped[str] = mapped_column(String(180), nullable=False)
    area_acres: Mapped[float] = mapped_column(Float, nullable=False)
    soil_type: Mapped[str] = mapped_column(String(60), nullable=False)
    irrigation_method: Mapped[str] = mapped_column(String(80), nullable=False)
    water_source: Mapped[str] = mapped_column(String(180), nullable=False)
    gps_lat: Mapped[str] = mapped_column(String(32), nullable=False)
    gps_lng: Mapped[str] = mapped_column(String(32), nullable=False)

    owner: Mapped["User"] = relationship(back_populates="farms")
    fields: Mapped[List["Field"]] = relationship(
        back_populates="farm", cascade="all, delete-orphan"
    )
    devices: Mapped[List["Device"]] = relationship(back_populates="farm")


class Field(TimestampMixin, Base):
    __tablename__ = "fields"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    farm_id: Mapped[int] = mapped_column(
        ForeignKey("farms.id", ondelete="CASCADE"), nullable=False, index=True
    )
    crop_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("crops.id", ondelete="SET NULL"), nullable=True, index=True
    )
    zone_label: Mapped[str] = mapped_column(String(40), nullable=False)
    field_name: Mapped[str] = mapped_column(String(150), nullable=False)
    area_acres: Mapped[float] = mapped_column(Float, nullable=False)
    soil_type: Mapped[str] = mapped_column(String(60), nullable=False)
    growth_stage: Mapped[str] = mapped_column(String(80), nullable=False)
    min_threshold: Mapped[float] = mapped_column(Float, nullable=False)
    target_min: Mapped[float] = mapped_column(Float, nullable=False)
    target_max: Mapped[float] = mapped_column(Float, nullable=False)
    max_threshold: Mapped[float] = mapped_column(Float, nullable=False)
    mode: Mapped[str] = mapped_column(String(20), default="AUTO", nullable=False)
    priority: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    latest_moisture_pct: Mapped[float] = mapped_column(Float, default=50.0, nullable=False)
    pump_state: Mapped[str] = mapped_column(String(20), default="OFF", nullable=False)

    farm: Mapped["Farm"] = relationship(back_populates="fields")
    crop: Mapped[Optional["Crop"]] = relationship(back_populates="fields")
    devices: Mapped[List["Device"]] = relationship(back_populates="field")
    sensor_readings: Mapped[List["SensorReading"]] = relationship(
        back_populates="field", cascade="all, delete-orphan"
    )
    irrigation_setting: Mapped[Optional["IrrigationSetting"]] = relationship(
        back_populates="field", uselist=False, cascade="all, delete-orphan"
    )
    schedules: Mapped[List["IrrigationSchedule"]] = relationship(
        back_populates="field", cascade="all, delete-orphan"
    )
    irrigation_logs: Mapped[List["IrrigationLog"]] = relationship(
        back_populates="field", cascade="all, delete-orphan"
    )
    pump_status: Mapped[Optional["PumpStatus"]] = relationship(
        back_populates="field", uselist=False, cascade="all, delete-orphan"
    )
    water_usage_records: Mapped[List["WaterUsage"]] = relationship(
        back_populates="field", cascade="all, delete-orphan"
    )
    alerts: Mapped[List["Alert"]] = relationship(
        back_populates="field", cascade="all, delete-orphan"
    )

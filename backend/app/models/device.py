from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base
from app.models.mixins import TimestampMixin, utc_now

if TYPE_CHECKING:
    from app.models.farm import Farm, Field


class Device(TimestampMixin, Base):
    __tablename__ = "devices"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    device_uid: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    farm_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("farms.id", ondelete="SET NULL"), nullable=True, index=True
    )
    field_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("fields.id", ondelete="SET NULL"), nullable=True, index=True
    )
    is_online: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    offline_safe_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    firmware_version: Mapped[str] = mapped_column(
        String(40), default="v1.4.2-offline", nullable=False
    )
    power_source: Mapped[str] = mapped_column(
        String(80), default="Solar + 12V LiFePO4", nullable=False
    )
    battery_pct: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    last_seen_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    last_sync_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    auth_token_hash: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    farm: Mapped[Optional["Farm"]] = relationship(back_populates="devices")
    field: Mapped[Optional["Field"]] = relationship(back_populates="devices")
    sensor_configurations: Mapped[List["SensorConfiguration"]] = relationship(
        back_populates="device", cascade="all, delete-orphan"
    )
    sensor_readings: Mapped[List["SensorReading"]] = relationship(
        back_populates="device", cascade="all, delete-orphan"
    )
    commands: Mapped[List["DeviceCommand"]] = relationship(
        back_populates="device", cascade="all, delete-orphan"
    )
    events: Mapped[List["DeviceEvent"]] = relationship(
        back_populates="device", cascade="all, delete-orphan"
    )


class SensorConfiguration(TimestampMixin, Base):
    __tablename__ = "sensor_configurations"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    device_id: Mapped[int] = mapped_column(
        ForeignKey("devices.id", ondelete="CASCADE"), nullable=False, index=True
    )
    sensor_type: Mapped[str] = mapped_column(String(50), default="capacitive_soil", nullable=False)
    dry_ref_adc: Mapped[int] = mapped_column(Integer, default=3150, nullable=False)
    wet_ref_adc: Mapped[int] = mapped_column(Integer, default=1320, nullable=False)
    health_status: Mapped[str] = mapped_column(String(20), default="OK", nullable=False)

    device: Mapped["Device"] = relationship(back_populates="sensor_configurations")


class SensorReading(TimestampMixin, Base):
    __tablename__ = "sensor_readings"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    field_id: Mapped[int] = mapped_column(
        ForeignKey("fields.id", ondelete="CASCADE"), nullable=False, index=True
    )
    device_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("devices.id", ondelete="SET NULL"), nullable=True, index=True
    )
    soil_moisture_pct: Mapped[float] = mapped_column(Float, nullable=False)
    raw_moisture_adc: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    temperature_c: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    humidity_pct: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    rain_detected: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    tank_level_pct: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    flow_rate_lpm: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    is_demo_data: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False, index=True
    )

    field: Mapped["Field"] = relationship(back_populates="sensor_readings")
    device: Mapped[Optional["Device"]] = relationship(back_populates="sensor_readings")


class DeviceCommand(TimestampMixin, Base):
    __tablename__ = "device_commands"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    device_id: Mapped[int] = mapped_column(
        ForeignKey("devices.id", ondelete="CASCADE"), nullable=False, index=True
    )
    command_type: Mapped[str] = mapped_column(String(40), nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="PENDING", nullable=False)
    payload: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    acknowledged_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    device: Mapped["Device"] = relationship(back_populates="commands")


class DeviceEvent(TimestampMixin, Base):
    __tablename__ = "device_events"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    device_id: Mapped[int] = mapped_column(
        ForeignKey("devices.id", ondelete="CASCADE"), nullable=False, index=True
    )
    event_type: Mapped[str] = mapped_column(String(60), nullable=False)
    severity: Mapped[str] = mapped_column(String(20), default="info", nullable=False)
    details: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )

    device: Mapped["Device"] = relationship(back_populates="events")

from datetime import date, datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, Date, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base
from app.models.mixins import TimestampMixin, utc_now

if TYPE_CHECKING:
    from app.models.farm import Field
    from app.models.user import User


class IrrigationSetting(TimestampMixin, Base):
    __tablename__ = "irrigation_settings"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    field_id: Mapped[int] = mapped_column(
        ForeignKey("fields.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    auto_mode: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    max_runtime_mins: Mapped[int] = mapped_column(Integer, default=45, nullable=False)
    max_session_litres: Mapped[float] = mapped_column(Float, default=2000.0, nullable=False)
    low_tank_cutoff_pct: Mapped[float] = mapped_column(Float, default=15.0, nullable=False)

    field: Mapped["Field"] = relationship(back_populates="irrigation_setting")


class IrrigationSchedule(TimestampMixin, Base):
    __tablename__ = "irrigation_schedules"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    field_id: Mapped[int] = mapped_column(
        ForeignKey("fields.id", ondelete="CASCADE"), nullable=False, index=True
    )
    frequency: Mapped[str] = mapped_column(String(80), default="Daily", nullable=False)
    start_time: Mapped[str] = mapped_column(String(16), nullable=False)
    duration_mins: Mapped[int] = mapped_column(Integer, default=30, nullable=False)
    priority: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    field: Mapped["Field"] = relationship(back_populates="schedules")


class IrrigationLog(TimestampMixin, Base):
    __tablename__ = "irrigation_logs"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    field_id: Mapped[int] = mapped_column(
        ForeignKey("fields.id", ondelete="CASCADE"), nullable=False, index=True
    )
    mode: Mapped[str] = mapped_column(String(20), nullable=False)
    action: Mapped[str] = mapped_column(String(40), nullable=False)
    reason: Mapped[str] = mapped_column(Text, nullable=False)
    duration_mins: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    litres_used: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    is_demo_data: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    logged_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False, index=True
    )

    field: Mapped["Field"] = relationship(back_populates="irrigation_logs")


class PumpStatus(TimestampMixin, Base):
    __tablename__ = "pump_status"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    field_id: Mapped[int] = mapped_column(
        ForeignKey("fields.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    status: Mapped[str] = mapped_column(String(20), default="OFF", nullable=False)
    mode: Mapped[str] = mapped_column(String(20), default="AUTO", nullable=False)
    flow_rate_lpm: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    decision_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    field: Mapped["Field"] = relationship(back_populates="pump_status")


class WaterUsage(TimestampMixin, Base):
    __tablename__ = "water_usage"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    field_id: Mapped[int] = mapped_column(
        ForeignKey("fields.id", ondelete="CASCADE"), nullable=False, index=True
    )
    usage_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    mode: Mapped[str] = mapped_column(String(20), default="Automated", nullable=False)
    duration_mins: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    litres_used: Mapped[float] = mapped_column(Float, nullable=False)
    avg_flow_lpm: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    baseline_litres: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    field: Mapped["Field"] = relationship(back_populates="water_usage_records")


class WeatherData(TimestampMixin, Base):
    __tablename__ = "weather_data"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    location: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    temperature_c: Mapped[float] = mapped_column(Float, nullable=False)
    humidity_pct: Mapped[float] = mapped_column(Float, nullable=False)
    rain_probability_pct: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    expected_rainfall_mm: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    condition: Mapped[str] = mapped_column(String(80), nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )


class Alert(TimestampMixin, Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    field_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("fields.id", ondelete="SET NULL"), nullable=True, index=True
    )
    severity: Mapped[str] = mapped_column(String(20), default="info", nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(60), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    detail: Mapped[str] = mapped_column(Text, nullable=False)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)

    user: Mapped["User"] = relationship(back_populates="alerts")
    field: Mapped[Optional["Field"]] = relationship(back_populates="alerts")

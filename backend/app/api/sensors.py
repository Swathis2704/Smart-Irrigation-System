from typing import List, Optional

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_owned_device_or_404, get_owned_field_or_404
from app.database.session import get_db
from app.models.device import SensorReading
from app.models.farm import Farm, Field
from app.models.user import User
from app.schemas.device import SensorReadingCreate, SensorReadingOut

router = APIRouter(prefix="/sensors", tags=["Sensors"])


@router.post("/readings", response_model=SensorReadingOut, status_code=status.HTTP_201_CREATED)
def record_sensor_reading(
    payload: SensorReadingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    field = get_owned_field_or_404(payload.field_id, current_user, db)
    if payload.device_id is not None:
        get_owned_device_or_404(payload.device_id, current_user, db)

    reading = SensorReading(**payload.model_dump())
    db.add(reading)

    field.latest_moisture_pct = payload.soil_moisture_pct
    if field.pump_status:
        field.pump_status.flow_rate_lpm = payload.flow_rate_lpm

    db.commit()
    db.refresh(reading)
    return reading


@router.get("/readings", response_model=List[SensorReadingOut])
def list_sensor_readings(
    field_id: Optional[int] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=500),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = (
        db.query(SensorReading)
        .join(Field, SensorReading.field_id == Field.id)
        .join(Farm, Field.farm_id == Farm.id)
    )
    if current_user.role != "admin":
        query = query.filter(Farm.owner_id == current_user.id)
    if field_id is not None:
        query = query.filter(SensorReading.field_id == field_id)
    return query.order_by(SensorReading.recorded_at.desc()).limit(limit).all()


@router.get("/latest", response_model=List[SensorReadingOut])
def get_latest_readings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    field_query = db.query(Field).join(Farm, Field.farm_id == Farm.id)
    if current_user.role != "admin":
        field_query = field_query.filter(Farm.owner_id == current_user.id)

    latest_list: List[SensorReading] = []
    for field in field_query.all():
        latest = (
            db.query(SensorReading)
            .filter(SensorReading.field_id == field.id)
            .order_by(SensorReading.recorded_at.desc())
            .first()
        )
        if latest:
            latest_list.append(latest)
    return latest_list

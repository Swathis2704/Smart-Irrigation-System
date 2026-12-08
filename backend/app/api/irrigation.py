from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_owned_field_or_404
from app.database.session import get_db
from app.models.device import SensorReading
from app.models.farm import Farm, Field
from app.models.irrigation import IrrigationLog, IrrigationSchedule, IrrigationSetting, PumpStatus
from app.models.user import User
from app.schemas.irrigation import (
    IrrigationLogOut,
    IrrigationModeRequest,
    IrrigationStartRequest,
    IrrigationStatusOut,
    IrrigationStopRequest,
    ScheduleCreate,
    ScheduleOut,
    ScheduleUpdate,
)

router = APIRouter(prefix="/irrigation", tags=["Irrigation"])


def _ensure_pump_and_setting(field: Field, db: Session):
    if not field.irrigation_setting:
        setting = IrrigationSetting(field_id=field.id, auto_mode=(field.mode == "AUTO"))
        db.add(setting)
        db.flush()
    if not field.pump_status:
        pump = PumpStatus(field_id=field.id, status=field.pump_state, mode=field.mode)
        db.add(pump)
        db.flush()
    db.refresh(field)


@router.get("/status", response_model=List[IrrigationStatusOut])
def get_irrigation_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Field).join(Farm, Field.farm_id == Farm.id)
    if current_user.role != "admin":
        query = query.filter(Farm.owner_id == current_user.id)

    results: List[IrrigationStatusOut] = []
    for field in query.order_by(Field.id.asc()).all():
        _ensure_pump_and_setting(field, db)
        results.append(
            IrrigationStatusOut(
                field_id=field.id,
                zone_label=field.zone_label,
                field_name=field.field_name,
                pump_status=field.pump_status.status,
                mode=field.pump_status.mode,
                flow_rate_lpm=field.pump_status.flow_rate_lpm,
                latest_moisture_pct=field.latest_moisture_pct,
                decision_reason=field.pump_status.decision_reason,
                max_runtime_mins=field.irrigation_setting.max_runtime_mins,
                max_session_litres=field.irrigation_setting.max_session_litres,
                low_tank_cutoff_pct=field.irrigation_setting.low_tank_cutoff_pct,
                is_demo_data=True,
            )
        )
    return results


@router.post("/start", response_model=IrrigationStatusOut)
def start_irrigation(
    payload: IrrigationStartRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.confirmed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Explicit operator confirmation is required to start the pump manually.",
        )

    field = get_owned_field_or_404(payload.field_id, current_user, db)
    _ensure_pump_and_setting(field, db)

    # Check latest tank level safety limit if a reading exists
    latest_reading = (
        db.query(SensorReading)
        .filter(SensorReading.field_id == field.id, SensorReading.tank_level_pct.is_not(None))
        .order_by(SensorReading.recorded_at.desc())
        .first()
    )
    if (
        latest_reading
        and latest_reading.tank_level_pct is not None
        and latest_reading.tank_level_pct < field.irrigation_setting.low_tank_cutoff_pct
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Irrigation blocked: tank level ({latest_reading.tank_level_pct}%) "
                f"is below safety cutoff ({field.irrigation_setting.low_tank_cutoff_pct}%)."
            ),
        )

    field.mode = "MANUAL"
    field.pump_state = "ON"
    field.pump_status.mode = "MANUAL"
    field.pump_status.status = "ON"
    field.pump_status.flow_rate_lpm = 24.5
    field.pump_status.decision_reason = payload.reason

    db.add(
        IrrigationLog(
            field_id=field.id,
            mode="MANUAL",
            action="PUMP_START",
            reason=payload.reason,
            is_demo_data=True,
        )
    )
    db.commit()
    db.refresh(field)

    return IrrigationStatusOut(
        field_id=field.id,
        zone_label=field.zone_label,
        field_name=field.field_name,
        pump_status=field.pump_status.status,
        mode=field.pump_status.mode,
        flow_rate_lpm=field.pump_status.flow_rate_lpm,
        latest_moisture_pct=field.latest_moisture_pct,
        decision_reason=field.pump_status.decision_reason,
        max_runtime_mins=field.irrigation_setting.max_runtime_mins,
        max_session_litres=field.irrigation_setting.max_session_litres,
        low_tank_cutoff_pct=field.irrigation_setting.low_tank_cutoff_pct,
        is_demo_data=True,
    )


@router.post("/stop")
def stop_irrigation(
    payload: IrrigationStopRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.field_id is not None:
        target_fields = [get_owned_field_or_404(payload.field_id, current_user, db)]
    else:
        query = db.query(Field).join(Farm, Field.farm_id == Farm.id)
        if current_user.role != "admin":
            query = query.filter(Farm.owner_id == current_user.id)
        target_fields = query.all()

    stopped_ids = []
    for field in target_fields:
        _ensure_pump_and_setting(field, db)
        field.pump_state = "OFF"
        field.pump_status.status = "OFF"
        field.pump_status.flow_rate_lpm = 0.0
        field.pump_status.decision_reason = payload.reason
        db.add(
            IrrigationLog(
                field_id=field.id,
                mode=field.mode,
                action="PUMP_STOP" if payload.field_id else "EMERGENCY_STOP",
                reason=payload.reason,
                is_demo_data=True,
            )
        )
        stopped_ids.append(field.id)

    db.commit()
    return {"stopped_field_ids": stopped_ids, "message": "Pump stop recorded."}


@router.put("/mode", response_model=IrrigationStatusOut)
def set_irrigation_mode(
    payload: IrrigationModeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    field = get_owned_field_or_404(payload.field_id, current_user, db)
    _ensure_pump_and_setting(field, db)

    field.mode = payload.mode
    field.irrigation_setting.auto_mode = payload.mode == "AUTO"
    field.pump_status.mode = payload.mode
    field.pump_status.decision_reason = f"Zone mode switched to {payload.mode} by operator."

    db.add(
        IrrigationLog(
            field_id=field.id,
            mode=payload.mode,
            action="MODE_CHANGE",
            reason=field.pump_status.decision_reason,
            is_demo_data=True,
        )
    )
    db.commit()
    db.refresh(field)

    return IrrigationStatusOut(
        field_id=field.id,
        zone_label=field.zone_label,
        field_name=field.field_name,
        pump_status=field.pump_status.status,
        mode=field.pump_status.mode,
        flow_rate_lpm=field.pump_status.flow_rate_lpm,
        latest_moisture_pct=field.latest_moisture_pct,
        decision_reason=field.pump_status.decision_reason,
        max_runtime_mins=field.irrigation_setting.max_runtime_mins,
        max_session_litres=field.irrigation_setting.max_session_litres,
        low_tank_cutoff_pct=field.irrigation_setting.low_tank_cutoff_pct,
        is_demo_data=True,
    )


@router.get("/history", response_model=List[IrrigationLogOut])
def get_irrigation_history(
    field_id: Optional[int] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = (
        db.query(IrrigationLog)
        .join(Field, IrrigationLog.field_id == Field.id)
        .join(Farm, Field.farm_id == Farm.id)
    )
    if current_user.role != "admin":
        query = query.filter(Farm.owner_id == current_user.id)
    if field_id is not None:
        query = query.filter(IrrigationLog.field_id == field_id)
    return query.order_by(IrrigationLog.logged_at.desc()).limit(limit).all()


@router.get("/schedules", response_model=List[ScheduleOut])
def list_schedules(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = (
        db.query(IrrigationSchedule)
        .join(Field, IrrigationSchedule.field_id == Field.id)
        .join(Farm, Field.farm_id == Farm.id)
    )
    if current_user.role != "admin":
        query = query.filter(Farm.owner_id == current_user.id)
    return query.order_by(IrrigationSchedule.id.asc()).all()


@router.post("/schedules", response_model=ScheduleOut, status_code=status.HTTP_201_CREATED)
def create_schedule(
    payload: ScheduleCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_owned_field_or_404(payload.field_id, current_user, db)
    schedule = IrrigationSchedule(**payload.model_dump())
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    return schedule


@router.put("/schedules/{schedule_id}", response_model=ScheduleOut)
def update_schedule(
    schedule_id: int,
    payload: ScheduleUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    schedule = db.query(IrrigationSchedule).filter(IrrigationSchedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Schedule not found.")
    get_owned_field_or_404(schedule.field_id, current_user, db)

    for attr, val in payload.model_dump(exclude_unset=True).items():
        setattr(schedule, attr, val)
    db.commit()
    db.refresh(schedule)
    return schedule


@router.delete("/schedules/{schedule_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_schedule(
    schedule_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    schedule = db.query(IrrigationSchedule).filter(IrrigationSchedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Schedule not found.")
    get_owned_field_or_404(schedule.field_id, current_user, db)
    db.delete(schedule)
    db.commit()
    return None

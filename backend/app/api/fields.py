from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_owned_farm_or_404, get_owned_field_or_404
from app.database.session import get_db
from app.models.farm import Crop, Farm, Field
from app.models.irrigation import IrrigationSetting, PumpStatus
from app.models.user import User
from app.schemas.farm import FieldCreate, FieldOut, FieldUpdate

router = APIRouter(prefix="/fields", tags=["Fields"])


def _serialize_field(field: Field) -> FieldOut:
    return FieldOut(
        id=field.id,
        farm_id=field.farm_id,
        crop_id=field.crop_id,
        crop_name=field.crop.name if field.crop else None,
        zone_label=field.zone_label,
        field_name=field.field_name,
        area_acres=field.area_acres,
        soil_type=field.soil_type,
        growth_stage=field.growth_stage,
        min_threshold=field.min_threshold,
        target_min=field.target_min,
        target_max=field.target_max,
        max_threshold=field.max_threshold,
        mode=field.mode,
        priority=field.priority,
        latest_moisture_pct=field.latest_moisture_pct,
        pump_state=field.pump_state,
        device_uid=field.devices[0].device_uid if field.devices else None,
        created_at=field.created_at,
        updated_at=field.updated_at,
    )


@router.get("", response_model=List[FieldOut])
def list_fields(
    farm_id: Optional[int] = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Field).join(Farm, Field.farm_id == Farm.id)
    if current_user.role != "admin":
        query = query.filter(Farm.owner_id == current_user.id)
    if farm_id is not None:
        query = query.filter(Field.farm_id == farm_id)
    rows = query.order_by(Field.id.asc()).all()
    return [_serialize_field(r) for r in rows]


@router.post("", response_model=FieldOut, status_code=status.HTTP_201_CREATED)
def create_field(
    payload: FieldCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_owned_farm_or_404(payload.farm_id, current_user, db)

    if payload.crop_id is not None:
        crop = db.query(Crop).filter(Crop.id == payload.crop_id).first()
        if not crop:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Crop not found.")

    field = Field(
        farm_id=payload.farm_id,
        crop_id=payload.crop_id,
        zone_label=payload.zone_label.strip(),
        field_name=payload.field_name.strip(),
        area_acres=payload.area_acres,
        soil_type=payload.soil_type.strip(),
        growth_stage=payload.growth_stage.strip(),
        min_threshold=payload.min_threshold,
        target_min=payload.target_min,
        target_max=payload.target_max,
        max_threshold=payload.max_threshold,
        mode=payload.mode,
        priority=payload.priority,
    )
    db.add(field)
    db.flush()

    db.add(
        IrrigationSetting(
            field_id=field.id,
            auto_mode=(payload.mode == "AUTO"),
        )
    )
    db.add(
        PumpStatus(
            field_id=field.id,
            status="OFF",
            mode=payload.mode,
            flow_rate_lpm=0.0,
            decision_reason="Field registered; awaiting initial sensor check.",
        )
    )
    db.commit()
    db.refresh(field)
    return _serialize_field(field)


@router.put("/{field_id}", response_model=FieldOut)
def update_field(
    field_id: int,
    payload: FieldUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    field = get_owned_field_or_404(field_id, current_user, db)
    updates = payload.model_dump(exclude_unset=True)

    if "farm_id" in updates and updates["farm_id"] is not None:
        get_owned_farm_or_404(updates["farm_id"], current_user, db)

    for attr, value in updates.items():
        setattr(field, attr, value.strip() if isinstance(value, str) else value)

    if not (field.min_threshold < field.target_min < field.target_max <= field.max_threshold):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Thresholds must satisfy min_threshold < target_min < target_max <= max_threshold.",
        )

    if field.pump_status and "mode" in updates:
        field.pump_status.mode = field.mode

    db.commit()
    db.refresh(field)
    return _serialize_field(field)


@router.delete("/{field_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_field(
    field_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    field = get_owned_field_or_404(field_id, current_user, db)
    db.delete(field)
    db.commit()
    return None

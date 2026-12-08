from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import (
    get_current_user,
    get_owned_device_or_404,
    get_owned_farm_or_404,
    get_owned_field_or_404,
)
from app.database.session import get_db
from app.models.device import Device, SensorConfiguration
from app.models.farm import Farm
from app.models.user import User
from app.schemas.device import DeviceOut, DeviceRegister, DeviceUpdate

router = APIRouter(prefix="/devices", tags=["Devices"])


def _serialize_device(device: Device) -> DeviceOut:
    cal = device.sensor_configurations[0] if device.sensor_configurations else None
    return DeviceOut(
        id=device.id,
        device_uid=device.device_uid,
        name=device.name,
        farm_id=device.farm_id,
        field_id=device.field_id,
        is_online=device.is_online,
        offline_safe_active=device.offline_safe_active,
        firmware_version=device.firmware_version,
        power_source=device.power_source,
        battery_pct=device.battery_pct,
        last_seen_at=device.last_seen_at,
        last_sync_at=device.last_sync_at,
        dry_ref_adc=cal.dry_ref_adc if cal else 3150,
        wet_ref_adc=cal.wet_ref_adc if cal else 1320,
        created_at=device.created_at,
    )


@router.get("", response_model=List[DeviceOut])
def list_devices(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Device).outerjoin(Farm, Device.farm_id == Farm.id)
    if current_user.role != "admin":
        query = query.filter(Farm.owner_id == current_user.id)
    rows = query.order_by(Device.id.asc()).all()
    return [_serialize_device(d) for d in rows]


@router.get("/status")
def devices_status_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Device).outerjoin(Farm, Device.farm_id == Farm.id)
    if current_user.role != "admin":
        query = query.filter(Farm.owner_id == current_user.id)
    devices = query.all()
    return {
        "total": len(devices),
        "online": sum(1 for d in devices if d.is_online),
        "offline": sum(1 for d in devices if not d.is_online),
        "devices": [_serialize_device(d) for d in devices],
    }


@router.post("/register", response_model=DeviceOut, status_code=status.HTTP_201_CREATED)
def register_device(
    payload: DeviceRegister,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    uid = payload.device_uid.strip().upper()
    if db.query(Device).filter(Device.device_uid == uid).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A device with this UID is already registered.",
        )

    get_owned_farm_or_404(payload.farm_id, current_user, db)
    if payload.field_id is not None:
        get_owned_field_or_404(payload.field_id, current_user, db)

    device = Device(
        device_uid=uid,
        name=payload.name.strip(),
        farm_id=payload.farm_id,
        field_id=payload.field_id,
        is_online=False,
        offline_safe_active=True,
        firmware_version=payload.firmware_version.strip(),
        power_source=payload.power_source.strip(),
    )
    db.add(device)
    db.flush()

    db.add(
        SensorConfiguration(
            device_id=device.id,
            sensor_type="capacitive_soil",
            dry_ref_adc=payload.dry_ref_adc,
            wet_ref_adc=payload.wet_ref_adc,
            health_status="PENDING",
        )
    )
    db.commit()
    db.refresh(device)
    return _serialize_device(device)


@router.put("/{device_id}", response_model=DeviceOut)
def update_device(
    device_id: int,
    payload: DeviceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    device = get_owned_device_or_404(device_id, current_user, db)
    updates = payload.model_dump(exclude_unset=True)

    if "field_id" in updates and updates["field_id"] is not None:
        get_owned_field_or_404(updates["field_id"], current_user, db)

    cal = device.sensor_configurations[0] if device.sensor_configurations else None
    if cal and ("dry_ref_adc" in updates or "wet_ref_adc" in updates):
        next_dry = updates.pop("dry_ref_adc", cal.dry_ref_adc)
        next_wet = updates.pop("wet_ref_adc", cal.wet_ref_adc)
        if next_dry <= next_wet:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="dry_ref_adc must be greater than wet_ref_adc.",
            )
        cal.dry_ref_adc = next_dry
        cal.wet_ref_adc = next_wet
    else:
        updates.pop("dry_ref_adc", None)
        updates.pop("wet_ref_adc", None)

    for attr, val in updates.items():
        setattr(device, attr, val.strip() if isinstance(val, str) else val)

    db.commit()
    db.refresh(device)
    return _serialize_device(device)


@router.delete("/{device_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_device(
    device_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    device = get_owned_device_or_404(device_id, current_user, db)
    db.delete(device)
    db.commit()
    return None

from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.deps import require_admin
from app.database.session import get_db
from app.models.device import Device
from app.models.farm import Farm, Field
from app.models.irrigation import Alert, PumpStatus, WaterUsage
from app.models.user import User
from app.schemas.auth import UserProfileOut

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/overview")
def admin_overview(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_farmers = db.query(func.count(User.id)).filter(User.role == "farmer").scalar() or 0
    total_farms = db.query(func.count(Farm.id)).scalar() or 0
    total_fields = db.query(func.count(Field.id)).scalar() or 0
    online_devices = db.query(func.count(Device.id)).filter(Device.is_online.is_(True)).scalar() or 0
    offline_devices = db.query(func.count(Device.id)).filter(Device.is_online.is_(False)).scalar() or 0
    active_pumps = db.query(func.count(PumpStatus.id)).filter(PumpStatus.status == "ON").scalar() or 0
    total_water_litres = db.query(func.coalesce(func.sum(WaterUsage.litres_used), 0.0)).scalar() or 0.0
    unread_alerts = db.query(func.count(Alert.id)).filter(Alert.is_read.is_(False)).scalar() or 0

    return {
        "total_farmers": total_farmers,
        "total_farms": total_farms,
        "total_fields": total_fields,
        "online_devices": online_devices,
        "offline_devices": offline_devices,
        "active_irrigation_sessions": active_pumps,
        "total_water_consumed_litres": round(float(total_water_litres), 2),
        "unread_alerts": unread_alerts,
    }


@router.get("/users", response_model=List[UserProfileOut])
def list_users(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.query(User).order_by(User.created_at.desc()).all()

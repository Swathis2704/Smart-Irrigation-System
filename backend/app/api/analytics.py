from typing import List

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.farm import Farm, Field
from app.models.irrigation import IrrigationLog, WaterUsage
from app.models.user import User
from app.schemas.irrigation import IrrigationLogOut, WaterUsageOut

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/water-usage", response_model=List[WaterUsageOut])
def get_water_usage(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = (
        db.query(WaterUsage)
        .join(Field, WaterUsage.field_id == Field.id)
        .join(Farm, Field.farm_id == Farm.id)
    )
    if current_user.role != "admin":
        query = query.filter(Farm.owner_id == current_user.id)
    return query.order_by(WaterUsage.usage_date.desc(), WaterUsage.id.desc()).all()


@router.get("/irrigation-history", response_model=List[IrrigationLogOut])
def get_analytics_irrigation_history(
    limit: int = Query(default=100, ge=1, le=500),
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
    return query.order_by(IrrigationLog.logged_at.desc()).limit(limit).all()

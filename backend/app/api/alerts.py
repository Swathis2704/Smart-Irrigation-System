from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.irrigation import Alert
from app.models.user import User
from app.schemas.irrigation import AlertOut, AlertReadUpdate

router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("", response_model=List[AlertOut])
def list_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Alert)
    if current_user.role != "admin":
        query = query.filter(Alert.user_id == current_user.id)
    return query.order_by(Alert.created_at.desc()).all()


@router.put("/read-all")
def mark_all_alerts_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Alert)
    if current_user.role != "admin":
        query = query.filter(Alert.user_id == current_user.id)
    updated = query.update({Alert.is_read: True})
    db.commit()
    return {"updated_count": updated}


@router.put("/{alert_id}/read", response_model=AlertOut)
def set_alert_read_status(
    alert_id: int,
    payload: AlertReadUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found.")
    if current_user.role != "admin" and alert.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this alert.",
        )
    alert.is_read = payload.is_read
    db.commit()
    db.refresh(alert)
    return alert

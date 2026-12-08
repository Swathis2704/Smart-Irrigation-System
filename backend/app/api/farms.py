from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_owned_farm_or_404
from app.database.session import get_db
from app.models.farm import Farm
from app.models.user import User
from app.schemas.farm import FarmCreate, FarmOut, FarmUpdate

router = APIRouter(prefix="/farms", tags=["Farms"])


@router.get("", response_model=List[FarmOut])
def list_farms(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Farm)
    if current_user.role != "admin":
        query = query.filter(Farm.owner_id == current_user.id)
    return query.order_by(Farm.id.asc()).all()


@router.post("", response_model=FarmOut, status_code=status.HTTP_201_CREATED)
def create_farm(
    payload: FarmCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farm = Farm(
        owner_id=current_user.id,
        name=payload.name.strip(),
        location=payload.location.strip(),
        area_acres=payload.area_acres,
        soil_type=payload.soil_type.strip(),
        irrigation_method=payload.irrigation_method.strip(),
        water_source=payload.water_source.strip(),
        gps_lat=payload.gps_lat.strip(),
        gps_lng=payload.gps_lng.strip(),
    )
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return farm


@router.put("/{farm_id}", response_model=FarmOut)
def update_farm(
    farm_id: int,
    payload: FarmUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farm = get_owned_farm_or_404(farm_id, current_user, db)
    for attr, value in payload.model_dump(exclude_unset=True).items():
        setattr(farm, attr, value.strip() if isinstance(value, str) else value)
    db.commit()
    db.refresh(farm)
    return farm


@router.delete("/{farm_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_farm(
    farm_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farm = get_owned_farm_or_404(farm_id, current_user, db)
    db.delete(farm)
    db.commit()
    return None

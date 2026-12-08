from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.farm import Crop
from app.models.user import User
from app.schemas.farm import CropCreate, CropOut, CropUpdate

router = APIRouter(prefix="/crops", tags=["Crops"])


@router.get("", response_model=List[CropOut])
def list_crops(
    _current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return db.query(Crop).order_by(Crop.id.asc()).all()


@router.post("", response_model=CropOut, status_code=status.HTTP_201_CREATED)
def create_crop(
    payload: CropCreate,
    _current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = db.query(Crop).filter(Crop.name == payload.name.strip()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A crop with this name already exists.",
        )
    crop = Crop(**payload.model_dump())
    db.add(crop)
    db.commit()
    db.refresh(crop)
    return crop


@router.put("/{crop_id}", response_model=CropOut)
def update_crop(
    crop_id: int,
    payload: CropUpdate,
    _current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Crop not found.")

    for attr, value in payload.model_dump(exclude_unset=True).items():
        setattr(crop, attr, value.strip() if isinstance(value, str) else value)

    if not (crop.min_threshold < crop.target_min < crop.target_max < crop.max_threshold):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Thresholds must satisfy min_threshold < target_min < target_max < max_threshold.",
        )

    db.commit()
    db.refresh(crop)
    return crop


@router.delete("/{crop_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_crop(
    crop_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can delete reference crop profiles.",
        )
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Crop not found.")
    db.delete(crop)
    db.commit()
    return None

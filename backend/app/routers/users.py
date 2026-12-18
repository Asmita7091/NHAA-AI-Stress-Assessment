from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User
from app.schemas.schemas import UserResponse, UserUpdateProfile
from app.auth.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/api/users", tags=["Users"])

@router.get("/me", response_model=UserResponse)
def read_user_me(current_user: User = Depends(get_current_user)):
    return UserResponse.from_orm(current_user)

@router.put("/me", response_model=UserResponse)
def update_user_me(payload: UserUpdateProfile, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if payload.full_name is not None:
        current_user.full_name = payload.full_name
    if payload.address is not None:
        current_user.address = payload.address
    if payload.contact_number is not None:
        current_user.contact_number = payload.contact_number
    if payload.gender is not None:
        current_user.gender = payload.gender
    if payload.occupation is not None:
        current_user.occupation = payload.occupation
    if payload.preferred_language is not None:
        current_user.preferred_language = payload.preferred_language
        
    db.commit()
    db.refresh(current_user)
    return UserResponse.from_orm(current_user)

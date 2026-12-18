from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.models import User, Referral, Case, CaseEvent, Notification, AuditLog
from app.schemas.schemas import ReferralCreateRequest, ReferralResponse
from app.auth.dependencies import get_current_user, require_officer

router = APIRouter(prefix="/api/referrals", tags=["Referrals"])

@router.post("", response_model=ReferralResponse)
def create_referral(
    payload: ReferralCreateRequest,
    current_user: User = Depends(require_officer),
    db: Session = Depends(get_db)
):
    target_case = db.query(Case).filter(Case.id == payload.case_id).first()
    if not target_case:
        raise HTTPException(status_code=404, detail="Case not found.")

    referral = Referral(
        case_id=payload.case_id,
        created_by_id=current_user.id,
        assigned_to_id=payload.assigned_to_id,
        referral_type=payload.referral_type,
        priority=payload.priority,
        status="Assigned" if payload.assigned_to_id else "Pending",
        notes=payload.notes
    )
    db.add(referral)
    
    # Add Case Event
    event = CaseEvent(
        case_id=target_case.id,
        title=f"Referral Created: {payload.referral_type}",
        description=f"Case referred for {payload.referral_type}. Priority: {payload.priority}",
        created_by_name=current_user.full_name,
        event_type="REFERRAL"
    )
    db.add(event)

    # Notify victim/public user
    notif = Notification(
        user_id=target_case.user_id,
        title="Support Referral Initiated",
        message=f"Your case {target_case.case_number} has been referred for {payload.referral_type}.",
        type="INFO",
        link=f"/public/cases/{target_case.id}"
    )
    db.add(notif)

    # Audit log
    audit = AuditLog(
        actor_user_id=current_user.id,
        action="REFERRAL_CREATED",
        resource_type="REFERRAL",
        resource_id=str(target_case.id)
    )
    db.add(audit)
    db.commit()

    return ReferralResponse.from_orm(referral)


@router.get("", response_model=List[ReferralResponse])
def get_referrals(current_user: User = Depends(require_officer), db: Session = Depends(get_db)):
    refs = db.query(Referral).order_by(Referral.created_at.desc()).all()
    return [ReferralResponse.from_orm(r) for r in refs]

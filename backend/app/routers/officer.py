from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.models.models import User, Case, CaseEvent, Referral, UserRole, RiskLevel, Notification, AuditLog
from app.schemas.schemas import CaseResponse, UserResponse
from app.auth.dependencies import require_officer

router = APIRouter(prefix="/api/officer", tags=["Officer"])

@router.get("/dashboard")
def get_officer_dashboard(current_user: User = Depends(require_officer), db: Session = Depends(get_db)):
    total_active = db.query(Case).filter(Case.status != "Resolved").count()
    critical_count = db.query(Case).filter(Case.risk_level == "CRITICAL", Case.status != "Resolved").count()
    high_count = db.query(Case).filter(Case.risk_level == "HIGH", Case.status != "Resolved").count()
    moderate_count = db.query(Case).filter(Case.risk_level == "MODERATE", Case.status != "Resolved").count()
    low_count = db.query(Case).filter(Case.risk_level == "LOW", Case.status != "Resolved").count()
    pending_referrals = db.query(Referral).filter(Referral.status == "Pending").count()

    priority_cases = db.query(Case).filter(Case.status != "Resolved").order_by(Case.svi_score.desc()).limit(10).all()

    # Risk Distribution data for charts
    risk_distribution = [
        {"name": "Critical", "value": critical_count, "color": "#EF4444"},
        {"name": "High", "value": high_count, "color": "#F97316"},
        {"name": "Moderate", "value": moderate_count, "color": "#F59E0B"},
        {"name": "Low", "value": low_count, "color": "#10B981"}
    ]

    return {
        "metrics": {
            "total_active": total_active,
            "critical": critical_count,
            "high": high_count,
            "moderate": moderate_count,
            "low": low_count,
            "pending_referrals": pending_referrals
        },
        "risk_distribution": risk_distribution,
        "priority_cases": [CaseResponse.from_orm(c) for c in priority_cases]
    }


@router.get("/cases", response_model=List[CaseResponse])
def get_officer_cases(current_user: User = Depends(require_officer), db: Session = Depends(get_db)):
    cases = db.query(Case).order_by(Case.created_at.desc()).all()
    return [CaseResponse.from_orm(c) for c in cases]


@router.get("/cases/{case_id}")
def get_officer_case_detail(case_id: int, current_user: User = Depends(require_officer), db: Session = Depends(get_db)):
    target_case = db.query(Case).filter(Case.id == case_id).first()
    if not target_case:
        raise HTTPException(status_code=404, detail="Case not found.")

    counsellors = db.query(User).filter(User.role == UserRole.COUNSELLOR.value).all()

    # Log view action
    audit = AuditLog(
        actor_user_id=current_user.id,
        action="OFFICER_VIEW_CASE_DETAIL",
        resource_type="CASE",
        resource_id=str(case_id)
    )
    db.add(audit)
    db.commit()

    return {
        "case": CaseResponse.from_orm(target_case),
        "victim_name": target_case.user.full_name if target_case.user else "Anonymous",
        "victim_contact": target_case.user.contact_number if target_case.user else "N/A",
        "victim_dob": target_case.user.date_of_birth if target_case.user else "N/A",
        "victim_age": target_case.user.calculated_age if target_case.user else 0,
        "available_counsellors": [{"id": c.id, "full_name": c.full_name, "email": c.email} for c in counsellors]
    }


@router.put("/cases/{case_id}/assign-counsellor")
def assign_counsellor(
    case_id: int,
    counsellor_id: int = Body(..., embed=True),
    current_user: User = Depends(require_officer),
    db: Session = Depends(get_db)
):
    target_case = db.query(Case).filter(Case.id == case_id).first()
    if not target_case:
        raise HTTPException(status_code=404, detail="Case not found.")

    counsellor = db.query(User).filter(User.id == counsellor_id, User.role == UserRole.COUNSELLOR.value).first()
    if not counsellor:
        raise HTTPException(status_code=400, detail="Invalid counsellor ID.")

    target_case.assigned_counsellor_id = counsellor.id
    target_case.status = "Support Assigned"

    event = CaseEvent(
        case_id=target_case.id,
        title="Counsellor Assigned",
        description=f"Assigned counsellor: {counsellor.full_name}",
        created_by_name=current_user.full_name,
        event_type="ASSIGNMENT"
    )
    db.add(event)

    # Notify victim
    notif = Notification(
        user_id=target_case.user_id,
        title="Counsellor Assigned",
        message=f"A dedicated support counsellor ({counsellor.full_name}) has been assigned to your case {target_case.case_number}.",
        type="SUCCESS",
        link=f"/public/cases/{target_case.id}"
    )
    db.add(notif)

    # Audit log
    audit = AuditLog(
        actor_user_id=current_user.id,
        action="ASSIGN_COUNSELLOR",
        resource_type="CASE",
        resource_id=str(case_id)
    )
    db.add(audit)
    db.commit()

    return {"message": "Counsellor assigned successfully."}

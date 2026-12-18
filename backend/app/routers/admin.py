from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.models import User, Case, Referral, AuditLog, UserRole
from app.schemas.schemas import UserResponse, AuditLogResponse
from app.auth.dependencies import require_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/dashboard")
def get_admin_dashboard(current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    total_cases = db.query(Case).count()
    critical_cases = db.query(Case).filter(Case.risk_level == "CRITICAL").count()
    active_officers = db.query(User).filter(User.role == UserRole.OFFICER.value, User.is_active == True).count()
    active_counsellors = db.query(User).filter(User.role == UserRole.COUNSELLOR.value, User.is_active == True).count()
    pending_referrals = db.query(Referral).filter(Referral.status == "Pending").count()
    completed_cases = db.query(Case).filter(Case.status == "Resolved").count()

    # Risk analytics for charts
    risk_stats = [
        {"name": "Critical", "value": critical_cases, "fill": "#EF4444"},
        {"name": "High", "value": db.query(Case).filter(Case.risk_level == "HIGH").count(), "fill": "#F97316"},
        {"name": "Moderate", "value": db.query(Case).filter(Case.risk_level == "MODERATE").count(), "fill": "#F59E0B"},
        {"name": "Low", "value": db.query(Case).filter(Case.risk_level == "LOW").count(), "fill": "#10B981"}
    ]

    # Language distribution
    lang_stats = [
        {"language": "English", "cases": int(total_cases * 0.45)},
        {"language": "Hindi", "cases": int(total_cases * 0.30)},
        {"language": "Bengali", "cases": int(total_cases * 0.12)},
        {"language": "Tamil", "cases": int(total_cases * 0.08)},
        {"language": "Others", "cases": int(total_cases * 0.05)}
    ]

    return {
        "metrics": {
            "total_users": total_users,
            "total_cases": total_cases,
            "critical_cases": critical_cases,
            "active_officers": active_officers,
            "active_counsellors": active_counsellors,
            "pending_referrals": pending_referrals,
            "completed_cases": completed_cases
        },
        "risk_stats": risk_stats,
        "lang_stats": lang_stats
    }


@router.get("/users", response_model=List[UserResponse])
def get_all_users(current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [UserResponse.from_orm(u) for u in users]


@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    new_role: str = Body(..., embed=True),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    if new_role not in [UserRole.PUBLIC.value, UserRole.OFFICER.value, UserRole.COUNSELLOR.value, UserRole.ADMIN.value]:
        raise HTTPException(status_code=400, detail="Invalid role specified.")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    user.role = new_role
    
    audit = AuditLog(
        actor_user_id=current_user.id,
        action="ROLE_CHANGE",
        resource_type="USER",
        resource_id=str(user_id),
        metadata_json=f'{{"new_role": "{new_role}"}}'
    )
    db.add(audit)
    db.commit()

    return {"message": f"User role updated to {new_role} successfully."}


@router.get("/official-requests", response_model=List[UserResponse])
def get_official_requests(current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    requests = db.query(User).filter(User.account_type == "OFFICIAL").order_by(User.created_at.desc()).all()
    return [UserResponse.from_orm(u) for u in requests]


@router.post("/official-requests/{user_id}/approve")
def approve_official_account(user_id: int, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    target_user = db.query(User).filter(User.id == user_id, User.account_type == "OFFICIAL").first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Official account request not found.")

    target_user.is_approved = True
    target_user.is_active = True

    audit = AuditLog(
        actor_user_id=current_user.id,
        action="APPROVE_OFFICIAL_ACCOUNT",
        resource_type="USER",
        resource_id=str(user_id),
        metadata_json=f'{{"official_id": "{target_user.official_id}", "role": "{target_user.role}"}}'
    )
    db.add(audit)
    db.commit()

    return {"message": f"Official account for {target_user.full_name} ({target_user.official_id}) approved successfully."}


@router.post("/official-requests/{user_id}/reject")
def reject_official_account(user_id: int, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    target_user = db.query(User).filter(User.id == user_id, User.account_type == "OFFICIAL").first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Official account request not found.")

    target_user.is_approved = False
    target_user.is_active = False

    audit = AuditLog(
        actor_user_id=current_user.id,
        action="REJECT_OFFICIAL_ACCOUNT",
        resource_type="USER",
        resource_id=str(user_id),
        metadata_json=f'{{"official_id": "{target_user.official_id}", "role": "{target_user.role}"}}'
    )
    db.add(audit)
    db.commit()

    return {"message": f"Official account for {target_user.full_name} ({target_user.official_id}) has been rejected/disabled."}


@router.get("/audit-logs", response_model=List[AuditLogResponse])
def get_audit_logs(current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(100).all()
    return [AuditLogResponse.from_orm(l) for l in logs]

from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.models import User, Case, CaseEvent, Appointment, Notification, AuditLog
from app.schemas.schemas import CaseResponse
from app.auth.dependencies import require_counsellor

router = APIRouter(prefix="/api/counsellor", tags=["Counsellor"])

@router.get("/dashboard")
def get_counsellor_dashboard(current_user: User = Depends(require_counsellor), db: Session = Depends(get_db)):
    assigned_cases = db.query(Case).filter(Case.assigned_counsellor_id == current_user.id).all()
    high_priority = [c for c in assigned_cases if c.risk_level in ["HIGH", "CRITICAL"]]
    appointments = db.query(Appointment).filter(Appointment.counsellor_id == current_user.id).all()

    return {
        "metrics": {
            "assigned_cases": len(assigned_cases),
            "high_priority": len(high_priority),
            "today_sessions": len(appointments),
            "followups_due": len([c for c in assigned_cases if c.status == "Support In Progress"])
        },
        "assigned_cases": [CaseResponse.from_orm(c) for c in assigned_cases],
        "appointments": [
            {
                "id": a.id,
                "case_id": a.case_id,
                "user_name": a.user.full_name if a.user else "Patient",
                "scheduled_at": a.scheduled_at,
                "status": a.status,
                "notes": a.notes
            } for a in appointments
        ]
    }


@router.get("/cases", response_model=List[CaseResponse])
def get_counsellor_cases(current_user: User = Depends(require_counsellor), db: Session = Depends(get_db)):
    assigned_cases = db.query(Case).filter(Case.assigned_counsellor_id == current_user.id).order_by(Case.created_at.desc()).all()
    return [CaseResponse.from_orm(c) for c in assigned_cases]


@router.post("/cases/{case_id}/notes")
def add_counselling_note(
    case_id: int,
    note: str = Body(..., embed=True),
    current_user: User = Depends(require_counsellor),
    db: Session = Depends(get_db)
):
    target_case = db.query(Case).filter(Case.id == case_id).first()
    if not target_case:
        raise HTTPException(status_code=404, detail="Case not found.")

    if target_case.assigned_counsellor_id != current_user.id and current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Forbidden. You are not assigned to this case.")

    target_case.status = "Support In Progress"

    event = CaseEvent(
        case_id=target_case.id,
        title="Counselling Session Note Added",
        description=note,
        created_by_name=current_user.full_name,
        event_type="COUNSELLING"
    )
    db.add(event)

    # Notify victim
    notif = Notification(
        user_id=target_case.user_id,
        title="Support Status Update",
        message=f"Your counsellor updated support notes for case {target_case.case_number}.",
        type="INFO",
        link=f"/public/cases/{target_case.id}"
    )
    db.add(notif)

    # Audit log
    audit = AuditLog(
        actor_user_id=current_user.id,
        action="COUNSELLING_NOTE_ADDED",
        resource_type="CASE",
        resource_id=str(case_id)
    )
    db.add(audit)
    db.commit()

    return {"message": "Counselling note recorded successfully."}

import datetime
import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.models import User, Case, CaseEvent, Assessment, AssessmentIndicator, UserRole, Notification, AuditLog
from app.schemas.schemas import CaseCreateRequest, CaseResponse, AIAnalysisResponse
from app.auth.dependencies import get_current_user
from app.ai.engine import analyze_stress_and_trauma

router = APIRouter(prefix="/api/cases", tags=["Cases"])

@router.post("", response_model=CaseResponse)
def create_case(payload: CaseCreateRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Run AI Analysis if not provided
    if payload.assessment_data:
        ai_res = payload.assessment_data.dict()
    else:
        ai_res = analyze_stress_and_trauma(
            input_text=payload.input_text or payload.description,
            audio_present=bool(payload.audio_base64)
        )

    case_num = f"NHAA-{datetime.date.today().year}-{random.randint(1000, 9999)}"
    
    new_case = Case(
        case_number=case_num,
        user_id=current_user.id,
        case_type=payload.case_type,
        description=payload.description,
        status="Submitted",
        risk_level=ai_res["risk_level"],
        svi_score=ai_res["svi_score"]
    )
    db.add(new_case)
    db.commit()
    db.refresh(new_case)

    # Save Event
    event = CaseEvent(
        case_id=new_case.id,
        title="Case Registered",
        description=f"Complaint registered under type: {payload.case_type}",
        created_by_name=current_user.full_name,
        event_type="CREATE"
    )
    db.add(event)

    # Save Assessment
    assessment = Assessment(
        case_id=new_case.id,
        user_id=current_user.id,
        assessment_type="VOICE" if payload.audio_base64 else "TEXT",
        language=payload.language or "en",
        status="COMPLETED",
        svi_score=ai_res["svi_score"],
        risk_level=ai_res["risk_level"],
        input_text=payload.input_text or payload.description,
        recommendations=ai_res.get("recommendations", [])
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    # Save Indicators
    for ind in ai_res.get("indicators", []):
        indicator_obj = AssessmentIndicator(
            assessment_id=assessment.id,
            indicator=ind.get("indicator") or ind.get("name"),
            severity=ind.get("severity", "MODERATE"),
            confidence=ind.get("confidence", 0.85)
        )
        db.add(indicator_obj)

    # Save Notification
    notif = Notification(
        user_id=current_user.id,
        title=f"Case Registered ({case_num})",
        message=f"Your case has been successfully submitted with Risk Level: {ai_res['risk_level']}.",
        type="SUCCESS",
        link=f"/public/cases/{new_case.id}"
    )
    db.add(notif)

    # Audit Log
    audit = AuditLog(
        actor_user_id=current_user.id,
        action="CASE_CREATED",
        resource_type="CASE",
        resource_id=str(new_case.id)
    )
    db.add(audit)
    db.commit()

    return CaseResponse.from_orm(new_case)


@router.get("/my", response_model=List[CaseResponse])
def get_my_cases(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    cases = db.query(Case).filter(Case.user_id == current_user.id).order_by(Case.created_at.desc()).all()
    return [CaseResponse.from_orm(c) for c in cases]


@router.get("/{case_id}", response_model=CaseResponse)
def get_case_by_id(case_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    target_case = db.query(Case).filter(Case.id == case_id).first()
    if not target_case:
        raise HTTPException(status_code=404, detail="Case not found.")

    # Object Level Authorization Check
    if current_user.role == UserRole.PUBLIC.value:
        if target_case.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Forbidden. You can only view your own cases.")
    elif current_user.role == UserRole.COUNSELLOR.value:
        if target_case.assigned_counsellor_id != current_user.id and current_user.role != UserRole.ADMIN.value:
            # Allow assigned counsellor or admin
            raise HTTPException(status_code=403, detail="Forbidden. You are not assigned to this case.")

    return CaseResponse.from_orm(target_case)

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, UserLocation, Consent, AuditLog
from app.schemas.schemas import LocationShareRequest, LocationStatusResponse, ConsentRequest
from app.auth.dependencies import get_current_user
import datetime, json

router = APIRouter(prefix="/api/location", tags=["Location"])

@router.post("/consent")
def set_location_consent(payload: ConsentRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    consent = db.query(Consent).filter(Consent.user_id == current_user.id, Consent.consent_type == "LOCATION").first()
    if not consent:
        consent = Consent(user_id=current_user.id, consent_type="LOCATION", accepted=payload.accepted)
        db.add(consent)
    else:
        consent.accepted = payload.accepted
        if not payload.accepted:
            consent.withdrawn_at = datetime.datetime.utcnow()
        else:
            consent.accepted_at = datetime.datetime.utcnow()
            consent.withdrawn_at = None

    # Audit log
    audit = AuditLog(
        actor_user_id=current_user.id,
        action="LOCATION_CONSENT_UPDATE",
        resource_type="CONSENT",
        metadata_json=json.dumps({"accepted": payload.accepted})
    )
    db.add(audit)
    db.commit()
    return {"message": "Location consent updated successfully.", "accepted": payload.accepted}


@router.post("", response_model=LocationStatusResponse)
def update_user_location(payload: LocationShareRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    consent = db.query(Consent).filter(Consent.user_id == current_user.id, Consent.consent_type == "LOCATION", Consent.accepted == True).first()
    if not consent:
        raise HTTPException(status_code=400, detail="Location consent has not been granted.")

    # Deactivate previous active location entries
    db.query(UserLocation).filter(UserLocation.user_id == current_user.id).update({"is_active": False})

    new_loc = UserLocation(
        user_id=current_user.id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        accuracy=payload.accuracy,
        consent_id=consent.id,
        is_active=True
    )
    db.add(new_loc)
    
    audit = AuditLog(
        actor_user_id=current_user.id,
        action="LOCATION_RECORDED",
        resource_type="USER_LOCATION",
        metadata_json=json.dumps({"lat": payload.latitude, "lng": payload.longitude})
    )
    db.add(audit)
    db.commit()

    return LocationStatusResponse(
        is_sharing=True,
        last_latitude=payload.latitude,
        last_longitude=payload.longitude,
        last_updated=new_loc.captured_at
    )


@router.delete("/sharing")
def stop_location_sharing(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(UserLocation).filter(UserLocation.user_id == current_user.id).update({"is_active": False})
    
    consent = db.query(Consent).filter(Consent.user_id == current_user.id, Consent.consent_type == "LOCATION").first()
    if consent:
        consent.accepted = False
        consent.withdrawn_at = datetime.datetime.utcnow()

    audit = AuditLog(
        actor_user_id=current_user.id,
        action="LOCATION_SHARING_STOPPED",
        resource_type="USER_LOCATION"
    )
    db.add(audit)
    db.commit()

    return {"message": "Location sharing stopped successfully."}


@router.get("/status", response_model=LocationStatusResponse)
def get_location_status(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    active_loc = db.query(UserLocation).filter(
        UserLocation.user_id == current_user.id,
        UserLocation.is_active == True
    ).order_by(UserLocation.captured_at.desc()).first()

    consent = db.query(Consent).filter(
        Consent.user_id == current_user.id,
        Consent.consent_type == "LOCATION",
        Consent.accepted == True
    ).first()

    if not active_loc or not consent:
        return LocationStatusResponse(is_sharing=False)

    return LocationStatusResponse(
        is_sharing=True,
        last_latitude=active_loc.latitude,
        last_longitude=active_loc.longitude,
        last_updated=active_loc.captured_at
    )

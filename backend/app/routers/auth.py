import json
import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.session import get_db
from app.models.models import User, UserRole, AuditLog, Consent, ApprovedOfficial
from app.schemas.schemas import UserSignupRequest, OfficialSignupRequest, PublicLoginRequest, OfficialLoginRequest, TokenResponse, UserResponse
from app.auth.security import get_password_hash, verify_password, create_access_token
from app.auth.dependencies import get_current_user

logger = logging.getLogger("auth_logger")
logging.basicConfig(level=logging.INFO)

router = APIRouter(prefix="/api/auth", tags=["Auth"])

def normalize_email(email: str) -> str:
    return email.strip().lower()

def normalize_phone(phone: str) -> str:
    return phone.strip()

def find_user_by_identifier(db: Session, identifier: str) -> User | None:
    cleaned = identifier.strip()
    lowered = cleaned.lower()
    digits = "".join(c for c in cleaned if c.isdigit())
    
    # 1. Exact email match, official_id match (case-insensitive), or contact number
    user = db.query(User).filter(
        (func.lower(User.email) == lowered) | 
        (func.lower(User.official_id) == lowered) |
        (User.contact_number == cleaned)
    ).first()
    
    if user:
        return user
        
    # 2. Flexible phone lookup by matching digits if digits provided
    if len(digits) >= 7:
        all_users = db.query(User).all()
        for u in all_users:
            u_digits = "".join(c for c in u.contact_number if c.isdigit())
            if u_digits and (u_digits == digits or u_digits.endswith(digits) or digits.endswith(u_digits)):
                return u
                
    return None

@router.post("/signup", response_model=TokenResponse)
def signup(payload: UserSignupRequest, db: Session = Depends(get_db)):
    clean_email = normalize_email(payload.email)
    clean_contact = normalize_phone(payload.contact_number)
    
    existing = find_user_by_identifier(db, clean_email) or find_user_by_identifier(db, clean_contact)
    if existing:
        logger.warning(f"Signup failed: Account already exists for email/phone identifier.")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address or contact number already exists."
        )

    user = User(
        full_name=payload.full_name.strip(),
        date_of_birth=payload.date_of_birth.strip(),
        address=payload.address.strip(),
        contact_number=clean_contact,
        email=clean_email,
        password_hash=get_password_hash(payload.password),
        gender=payload.gender.strip(),
        occupation=payload.occupation.strip(),
        role=UserRole.PUBLIC.value,
        account_type="PUBLIC",
        is_approved=True,
        preferred_language="en",
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Track Consents
    c_terms = Consent(user_id=user.id, consent_type="TERMS", accepted=True)
    c_privacy = Consent(user_id=user.id, consent_type="PRIVACY", accepted=True)
    db.add_all([c_terms, c_privacy])

    # Audit log
    audit = AuditLog(
        actor_user_id=user.id,
        action="USER_SIGNUP",
        resource_type="USER",
        resource_id=str(user.id),
        metadata_json=json.dumps({"email": user.email, "role": user.role})
    )
    db.add(audit)
    db.commit()

    logger.info(f"User signup successful for user_id={user.id}, email={user.email}")
    token = create_access_token({"sub": str(user.id), "role": user.role})
    return TokenResponse(access_token=token, token_type="bearer", user=UserResponse.from_orm(user))


@router.post("/official-signup", response_model=TokenResponse)
def official_signup(payload: OfficialSignupRequest, db: Session = Depends(get_db)):
    clean_official_id = payload.official_id.strip().upper()
    clean_email = normalize_email(payload.email)
    clean_contact = normalize_phone(payload.contact_number)
    requested_role = payload.requested_role.strip().upper()

    # 1. Verify against ApprovedOfficial table
    approved_off = db.query(ApprovedOfficial).filter(
        func.upper(ApprovedOfficial.official_id) == clean_official_id
    ).first()

    if not approved_off:
        logger.warning(f"Official signup failed: Official ID '{clean_official_id}' not found")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Official ID could not be verified."
        )

    if approved_off.allowed_role.upper() != requested_role:
        logger.warning(f"Official signup failed: Role mismatch for Official ID '{clean_official_id}'")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Official ID '{clean_official_id}' is authorized for role '{approved_off.allowed_role}', not '{requested_role}'."
        )

    # 2. Check existing account
    existing = find_user_by_identifier(db, clean_email) or find_user_by_identifier(db, clean_official_id)
    if existing:
        logger.warning(f"Official signup failed: Account already exists")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this Official ID or email address already exists."
        )

    # 3. Create official user with is_approved = False
    user = User(
        full_name=payload.full_name.strip(),
        date_of_birth="1990-01-01",
        address="Official Department Headquarters",
        contact_number=clean_contact,
        email=clean_email,
        password_hash=get_password_hash(payload.password),
        gender="Not Specified",
        occupation=f"{requested_role} ({payload.department.strip()})",
        role=requested_role,
        account_type="OFFICIAL",
        official_id=clean_official_id,
        department=payload.department.strip(),
        is_approved=False,  # Needs admin approval
        is_active=True,
        preferred_language="en"
    )
    db.add(user)
    approved_off.is_used = True
    db.commit()
    db.refresh(user)

    audit = AuditLog(
        actor_user_id=user.id,
        action="OFFICIAL_SIGNUP",
        resource_type="USER",
        resource_id=str(user.id),
        metadata_json=json.dumps({"official_id": clean_official_id, "role": requested_role})
    )
    db.add(audit)
    db.commit()

    logger.info(f"Official signup created for user_id={user.id}, official_id={clean_official_id} (Pending Approval)")
    token = create_access_token({"sub": str(user.id), "role": user.role})
    return TokenResponse(access_token=token, token_type="bearer", user=UserResponse.from_orm(user))


@router.post("/login", response_model=TokenResponse)
def public_login(payload: PublicLoginRequest, db: Session = Depends(get_db)):
    clean_id = payload.email_or_phone.strip()
    user = find_user_by_identifier(db, clean_id)
    
    if not user:
        logger.warning(f"Public login failed: User not found for identifier '{clean_id}'")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email/phone or password.")

    if not verify_password(payload.password, user.password_hash):
        logger.warning(f"Public login failed: Password mismatch for user ID {user.id}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email/phone or password.")

    if user.role != UserRole.PUBLIC.value:
        logger.warning(f"Public login failed: Role mismatch for user ID {user.id} (Role: {user.role})")
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Official staff should login via Official Login page.")

    if not user.is_active:
        logger.warning(f"Public login failed: User ID {user.id} account is inactive")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Your account is currently inactive. Please contact the administrator.")

    audit = AuditLog(
        actor_user_id=user.id,
        action="PUBLIC_LOGIN",
        resource_type="USER",
        resource_id=str(user.id)
    )
    db.add(audit)
    db.commit()

    logger.info(f"Public login successful for user_id={user.id}")
    token = create_access_token({"sub": str(user.id), "role": user.role})
    return TokenResponse(access_token=token, token_type="bearer", user=UserResponse.from_orm(user))


@router.post("/official-login", response_model=TokenResponse)
def official_login(payload: OfficialLoginRequest, db: Session = Depends(get_db)):
    clean_id = payload.official_id.strip()
    user = find_user_by_identifier(db, clean_id)

    if not user:
        logger.warning(f"Official login failed: User not found for official_id '{clean_id}'")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email/ID or password.")

    if not verify_password(payload.password, user.password_hash):
        logger.warning(f"Official login failed: Password mismatch for official user ID {user.id}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email/ID or password.")

    if user.role not in [UserRole.OFFICER.value, UserRole.COUNSELLOR.value, UserRole.ADMIN.value] or user.account_type == "PUBLIC":
        logger.warning(f"Official login failed: Public user ID {user.id} attempting official login")
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied. Public users cannot access official portal.")

    if not user.is_active:
        logger.warning(f"Official login failed: User ID {user.id} account is inactive")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Your account is currently inactive. Please contact the administrator.")

    if not user.is_approved:
        logger.warning(f"Official login failed: User ID {user.id} official account pending approval")
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Your official account is pending verification. Please contact the administrator.")

    audit = AuditLog(
        actor_user_id=user.id,
        action="OFFICIAL_LOGIN",
        resource_type="USER",
        resource_id=str(user.id),
        metadata_json=json.dumps({"role": user.role})
    )
    db.add(audit)
    db.commit()

    logger.info(f"Official login successful for user_id={user.id}, role={user.role}")
    token = create_access_token({"sub": str(user.id), "role": user.role})
    return TokenResponse(access_token=token, token_type="bearer", user=UserResponse.from_orm(user))


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.from_orm(current_user)


@router.post("/logout")
def logout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    audit = AuditLog(
        actor_user_id=current_user.id,
        action="LOGOUT",
        resource_type="USER",
        resource_id=str(current_user.id)
    )
    db.add(audit)
    db.commit()
    logger.info(f"User logout recorded for user_id={current_user.id}")
    return {"message": "Successfully logged out."}

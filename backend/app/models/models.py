import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey, Enum as SQLEnum, JSON
)
from sqlalchemy.orm import relationship
from app.database.session import Base
import enum

class UserRole(str, enum.Enum):
    PUBLIC = "PUBLIC"
    OFFICER = "OFFICER"
    COUNSELLOR = "COUNSELLOR"
    ADMIN = "ADMIN"

class CaseStatus(str, enum.Enum):
    SUBMITTED = "Submitted"
    ASSESSMENT_COMPLETED = "Assessment Completed"
    CASE_REVIEWED = "Case Reviewed"
    SUPPORT_ASSIGNED = "Support Assigned"
    SUPPORT_IN_PROGRESS = "Support In Progress"
    RESOLVED = "Resolved"
    CLOSED = "Closed"

class RiskLevel(str, enum.Enum):
    LOW = "LOW"
    MODERATE = "MODERATE"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255), nullable=False)
    date_of_birth = Column(String(50), nullable=False)  # ISO YYYY-MM-DD
    address = Column(Text, nullable=False)
    contact_number = Column(String(50), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    gender = Column(String(50), nullable=False)
    occupation = Column(String(100), nullable=False)
    role = Column(String(50), default=UserRole.PUBLIC.value, nullable=False)
    account_type = Column(String(50), default="PUBLIC", nullable=False)
    official_id = Column(String(100), nullable=True, index=True)
    department = Column(String(255), nullable=True)
    is_approved = Column(Boolean, default=True, nullable=False)
    preferred_language = Column(String(20), default="en", nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)


    # Relationships
    cases = relationship("Case", back_populates="user", foreign_keys="[Case.user_id]")
    consents = relationship("Consent", back_populates="user")
    locations = relationship("UserLocation", back_populates="user")
    notifications = relationship("Notification", back_populates="user")

    @property
    def calculated_age(self) -> int:
        if not self.date_of_birth:
            return 0
        try:
            dob = datetime.datetime.strptime(self.date_of_birth, "%Y-%m-%d").date()
            today = datetime.date.today()
            age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
            return max(0, age)
        except Exception:
            return 0


class ApprovedOfficial(Base):
    __tablename__ = "approved_officials"

    id = Column(Integer, primary_key=True, index=True)
    official_id = Column(String(100), unique=True, index=True, nullable=False)
    department = Column(String(255), nullable=False)
    allowed_role = Column(String(50), nullable=False)  # OFFICER, COUNSELLOR, ADMIN
    is_used = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Case(Base):
    __tablename__ = "cases"

    id = Column(Integer, primary_key=True, index=True)
    case_number = Column(String(50), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    case_type = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(String(50), default=CaseStatus.SUBMITTED.value, nullable=False)
    risk_level = Column(String(50), default=RiskLevel.LOW.value, nullable=False)
    svi_score = Column(Float, default=0.0)
    assigned_counsellor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    assigned_officer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    user = relationship("User", foreign_keys=[user_id], back_populates="cases")
    assigned_counsellor = relationship("User", foreign_keys=[assigned_counsellor_id])
    assigned_officer = relationship("User", foreign_keys=[assigned_officer_id])
    events = relationship("CaseEvent", back_populates="case", cascade="all, delete-orphan")
    assessments = relationship("Assessment", back_populates="case", cascade="all, delete-orphan")
    referrals = relationship("Referral", back_populates="case", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="case", cascade="all, delete-orphan")


class CaseEvent(Base):
    __tablename__ = "case_events"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    created_by_name = Column(String(255), nullable=False)
    event_type = Column(String(50), default="UPDATE")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    case = relationship("Case", back_populates="events")


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assessment_type = Column(String(50), nullable=False)  # TEXT, VOICE, CHAT
    language = Column(String(20), default="en")
    status = Column(String(50), default="COMPLETED")
    svi_score = Column(Float, nullable=False)
    risk_level = Column(String(50), nullable=False)
    input_text = Column(Text, nullable=True)
    audio_url = Column(String(500), nullable=True)
    recommendations = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    case = relationship("Case", back_populates="assessments")
    indicators = relationship("AssessmentIndicator", back_populates="assessment", cascade="all, delete-orphan")


class AssessmentIndicator(Base):
    __tablename__ = "assessment_indicators"

    id = Column(Integer, primary_key=True, index=True)
    assessment_id = Column(Integer, ForeignKey("assessments.id"), nullable=False)
    indicator = Column(String(100), nullable=False)
    severity = Column(String(50), nullable=False)  # LOW, MODERATE, HIGH, CRITICAL
    confidence = Column(Float, nullable=False)

    assessment = relationship("Assessment", back_populates="indicators")


class Referral(Base):
    __tablename__ = "referrals"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=False)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_to_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    referral_type = Column(String(100), nullable=False)  # Counselling, Legal, Medical, Police, Protection, Emergency
    priority = Column(String(50), default="HIGH")
    status = Column(String(50), default="Pending")  # Pending, Assigned, In Progress, Completed, Cancelled
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    case = relationship("Case", back_populates="referrals")
    created_by = relationship("User", foreign_keys=[created_by_id])
    assigned_to = relationship("User", foreign_keys=[assigned_to_id])


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    counsellor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    scheduled_at = Column(DateTime, nullable=False)
    status = Column(String(50), default="SCHEDULED")  # SCHEDULED, COMPLETED, CANCELLED
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    case = relationship("Case", back_populates="appointments")
    user = relationship("User", foreign_keys=[user_id])
    counsellor = relationship("User", foreign_keys=[counsellor_id])


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="INFO")
    is_read = Column(Boolean, default=False)
    link = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="notifications")


class Consent(Base):
    __tablename__ = "consents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    consent_type = Column(String(50), nullable=False)  # TERMS, PRIVACY, AI_ASSESSMENT, LOCATION, VOICE_PROCESSING
    version = Column(String(20), default="1.0")
    accepted = Column(Boolean, default=True)
    accepted_at = Column(DateTime, default=datetime.datetime.utcnow)
    withdrawn_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="consents")


class UserLocation(Base):
    __tablename__ = "user_locations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    accuracy = Column(Float, nullable=True)
    captured_at = Column(DateTime, default=datetime.datetime.utcnow)
    consent_id = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)

    user = relationship("User", back_populates="locations")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    actor_user_id = Column(Integer, nullable=True)
    action = Column(String(100), nullable=False)
    resource_type = Column(String(100), nullable=False)
    resource_id = Column(String(100), nullable=True)
    metadata_json = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)


class PatientSelfAssessment(Base):
    __tablename__ = "patient_self_assessments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    mood = Column(String(50), nullable=False)
    stress_level = Column(Integer, nullable=False)
    anxiety_level = Column(Integer, nullable=False)
    energy_level = Column(Integer, nullable=False)
    sleep_hours = Column(String(50), nullable=False)
    sleep_quality = Column(String(50), nullable=False)
    appetite = Column(String(50), nullable=False)
    concentration = Column(String(50), nullable=False)
    fatigue_frequency = Column(String(50), nullable=False)
    symptoms = Column(JSON, nullable=False)
    main_concern = Column(Text, nullable=False)
    additional_notes = Column(Text, nullable=True)
    score = Column(Integer, nullable=False)
    category = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", backref="self_assessments")


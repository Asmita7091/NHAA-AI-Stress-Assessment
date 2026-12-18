from pydantic import BaseModel, EmailStr, Field, model_validator
from typing import Optional, List
import datetime

class UserSignupRequest(BaseModel):
    full_name: str
    date_of_birth: str  # YYYY-MM-DD
    address: str
    contact_number: str
    email: EmailStr
    password: str
    confirm_password: str
    gender: str
    occupation: str
    terms_accepted: bool
    privacy_accepted: bool

    @model_validator(mode='after')
    def validate_signup(self):
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match.")
        if not self.terms_accepted or not self.privacy_accepted:
            raise ValueError("You must agree to the Terms & Conditions and Privacy Policy.")
        
        try:
            dob = datetime.datetime.strptime(self.date_of_birth, "%Y-%m-%d").date()
        except ValueError:
            raise ValueError("Invalid date of birth format. Use YYYY-MM-DD.")
            
        today = datetime.date.today()
        if dob >= today:
            raise ValueError("Date of birth cannot be in the future.")
            
        age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
        if age < 5:
            raise ValueError("Please provide a valid date of birth.")
            
        return self


class OfficialSignupRequest(BaseModel):
    full_name: str
    official_id: str
    email: EmailStr
    contact_number: str
    requested_role: str  # OFFICER, COUNSELLOR, ADMIN
    department: str
    password: str
    confirm_password: str

    @model_validator(mode='after')
    def validate_official_signup(self):
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match.")
        if self.requested_role.upper() not in ["OFFICER", "COUNSELLOR", "ADMIN"]:
            raise ValueError("Invalid official role requested.")
        if not self.official_id.strip():
            raise ValueError("Official ID is required.")
        return self


class PublicLoginRequest(BaseModel):
    email_or_phone: str
    password: str


class OfficialLoginRequest(BaseModel):
    official_id: str
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    date_of_birth: Optional[str] = "1990-01-01"
    calculated_age: Optional[int] = 0
    address: Optional[str] = ""
    contact_number: Optional[str] = ""
    email: str
    gender: Optional[str] = ""
    occupation: Optional[str] = ""
    role: str
    account_type: Optional[str] = "PUBLIC"
    official_id: Optional[str] = None
    department: Optional[str] = None
    is_approved: Optional[bool] = True
    preferred_language: Optional[str] = "en"
    is_active: bool
    created_at: datetime.datetime

    class Config:
        from_attributes = True


class UserUpdateProfile(BaseModel):
    full_name: Optional[str] = None
    address: Optional[str] = None
    contact_number: Optional[str] = None
    gender: Optional[str] = None
    occupation: Optional[str] = None
    preferred_language: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class AssessmentIndicatorSchema(BaseModel):
    indicator: str
    severity: str
    confidence: float

    class Config:
        from_attributes = True


class AIAnalysisRequest(BaseModel):
    input_text: Optional[str] = None
    language: Optional[str] = "en"
    answers: Optional[dict] = None


class AIAnalysisResponse(BaseModel):
    svi_score: float
    risk_level: str
    indicators: List[AssessmentIndicatorSchema]
    recommendations: List[str]
    disclaimer: str
    speech_metrics: Optional[dict] = None
    transcription: Optional[str] = None


class ConversationStartRequest(BaseModel):
    language: Optional[str] = "en"
    initial_intent: Optional[str] = None


class ConversationMessageRequest(BaseModel):
    session_id: str
    user_message: str
    language: Optional[str] = "en"
    current_stage: Optional[str] = "CONVERSATION"
    question_id: Optional[str] = None
    answered_question_ids: Optional[List[str]] = None
    answers: Optional[dict] = None


class ConversationMessageResponse(BaseModel):
    session_id: str
    ai_response: str
    stage: str
    progress: int
    is_emergency: bool
    is_completed: bool
    quick_options: List[str]
    question_id: Optional[str] = None
    answered_question_ids: Optional[List[str]] = None
    detected_signals: Optional[dict] = None
    summary_data: Optional[dict] = None


class ConversationCompleteRequest(BaseModel):
    session_id: str
    full_narrative: str
    language: Optional[str] = "en"
    incident_data: Optional[dict] = None
    safety_answers: Optional[dict] = None


class CaseCreateRequest(BaseModel):
    case_type: str
    description: str
    input_text: Optional[str] = None
    audio_base64: Optional[str] = None
    language: Optional[str] = "en"
    assessment_data: Optional[AIAnalysisResponse] = None


class CaseEventResponse(BaseModel):
    id: int
    title: str
    description: str
    created_by_name: str
    event_type: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True


class CaseResponse(BaseModel):
    id: int
    case_number: str
    user_id: int
    case_type: str
    description: str
    status: str
    risk_level: str
    svi_score: float
    assigned_counsellor_id: Optional[int] = None
    assigned_officer_id: Optional[int] = None
    created_at: datetime.datetime
    updated_at: datetime.datetime
    events: Optional[List[CaseEventResponse]] = []

    class Config:
        from_attributes = True


class ReferralCreateRequest(BaseModel):
    case_id: int
    referral_type: str
    assigned_to_id: Optional[int] = None
    priority: str = "HIGH"
    notes: Optional[str] = None


class ReferralResponse(BaseModel):
    id: int
    case_id: int
    created_by_id: int
    assigned_to_id: Optional[int] = None
    referral_type: str
    priority: str
    status: str
    notes: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True


class LocationShareRequest(BaseModel):
    latitude: float
    longitude: float
    accuracy: Optional[float] = None


class LocationStatusResponse(BaseModel):
    is_sharing: bool
    last_latitude: Optional[float] = None
    last_longitude: Optional[float] = None
    last_updated: Optional[datetime.datetime] = None


class ConsentRequest(BaseModel):
    consent_type: str
    accepted: bool


class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    type: str
    is_read: bool
    link: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True


class AuditLogResponse(BaseModel):
    id: int
    actor_user_id: Optional[int] = None
    action: str
    resource_type: str
    resource_id: Optional[str] = None
    metadata_json: Optional[str] = None
    timestamp: datetime.datetime

    class Config:
        from_attributes = True


class PatientSelfAssessmentCreateRequest(BaseModel):
    mood: str
    stress_level: int = Field(..., ge=1, le=10)
    anxiety_level: int = Field(..., ge=1, le=10)
    energy_level: int = Field(..., ge=1, le=10)
    sleep_hours: str
    sleep_quality: str
    appetite: str
    concentration: str
    fatigue_frequency: str
    symptoms: List[str]
    main_concern: Optional[str] = ""
    additional_notes: Optional[str] = ""


class PatientSelfAssessmentResponse(BaseModel):
    id: int
    user_id: int
    mood: str
    stress_level: int
    anxiety_level: int
    energy_level: int
    sleep_hours: str
    sleep_quality: str
    appetite: str
    concentration: str
    fatigue_frequency: str
    symptoms: List[str]
    main_concern: Optional[str] = ""
    additional_notes: Optional[str] = None
    score: int
    category: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True


import uuid
import os
import tempfile

from pathlib import Path
from typing import Optional, List

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
    status,
)

from sqlalchemy.orm import Session

from app.database.session import get_db

from app.schemas.schemas import (
    AIAnalysisRequest,
    AIAnalysisResponse,
    PatientSelfAssessmentCreateRequest,
    PatientSelfAssessmentResponse,
    ConversationStartRequest,
    ConversationMessageRequest,
    ConversationMessageResponse,
    ConversationCompleteRequest,
)

from app.models.models import PatientSelfAssessment

from app.auth.dependencies import get_current_user

from app.ai.engine import (
    analyze_stress_and_trauma,
    analyze_voice_acoustics,
    generate_adaptive_response,
    detect_language,
)

from app.ai.real_audio_analyzer import (
    predict_bengali_emotion,
)


# ============================================================
# ROUTER
# ============================================================

router = APIRouter(
    prefix="/api/assessments",
    tags=["Assessments"]
)


# ============================================================
# SELF ASSESSMENT SCORE
# ============================================================

def compute_self_assessment_score(
    req: PatientSelfAssessmentCreateRequest
) -> tuple[int, str]:

    pts = 0.0

    # --------------------------------------------------------
    # 1. Mood
    # --------------------------------------------------------

    mood_lower = req.mood.lower()

    if "very happy" in mood_lower or mood_lower == "happy":
        pts += 0

    elif "neutral" in mood_lower:
        pts += 3

    elif "sad" in mood_lower or "anxious" in mood_lower:
        pts += 10

    elif "very sad" in mood_lower or "angry" in mood_lower:
        pts += 15

    else:
        pts += 5

    # --------------------------------------------------------
    # 2. Stress Level
    # --------------------------------------------------------

    pts += (req.stress_level - 1) * 2.22

    # --------------------------------------------------------
    # 3. Anxiety Level
    # --------------------------------------------------------

    pts += (req.anxiety_level - 1) * 2.22

    # --------------------------------------------------------
    # 4. Energy Level
    # --------------------------------------------------------

    pts += (10 - req.energy_level) * 1.11

    # --------------------------------------------------------
    # 5. Sleep Hours
    # --------------------------------------------------------

    sh = req.sleep_hours.lower()

    if "less than 4" in sh:
        pts += 8

    elif "4–6" in sh or "4-6" in sh:
        pts += 4

    elif "more than 8" in sh:
        pts += 2

    # --------------------------------------------------------
    # Sleep Quality
    # --------------------------------------------------------

    sq = req.sleep_quality.lower()

    if "very poor" in sq:
        pts += 7

    elif "poor" in sq:
        pts += 5

    elif "average" in sq:
        pts += 2

    # --------------------------------------------------------
    # 6. Daily Life
    # --------------------------------------------------------

    if "normal" not in req.appetite.lower():
        pts += 3

    # Concentration

    conc = req.concentration.lower()

    if "very poor" in conc:
        pts += 4

    elif "poor" in conc:
        pts += 3

    elif "average" in conc:
        pts += 1

    # Fatigue

    fat = req.fatigue_frequency.lower()

    if "almost always" in fat:
        pts += 3

    elif "often" in fat:
        pts += 2

    elif "sometimes" in fat:
        pts += 1

    # --------------------------------------------------------
    # 7. Symptoms
    # --------------------------------------------------------

    if not any(
        "none" in s.lower()
        for s in req.symptoms
    ):
        pts += min(
            10.0,
            len(req.symptoms) * 1.5
        )

    # --------------------------------------------------------
    # Final score
    # --------------------------------------------------------

    final_score = int(
        round(
            min(
                100.0,
                max(0.0, pts)
            )
        )
    )

    # --------------------------------------------------------
    # Category
    # --------------------------------------------------------

    if final_score <= 25:
        category = "Low Concern"

    elif final_score <= 50:
        category = "Mild Concern"

    elif final_score <= 75:
        category = "Moderate Concern"

    else:
        category = "High Concern"

    return final_score, category


# ============================================================
# TEXT ASSESSMENT
# ============================================================

@router.post(
    "/text",
    response_model=AIAnalysisResponse
)
def analyze_text_assessment(
    payload: AIAnalysisRequest,
    current_user=Depends(get_current_user)
):

    result = analyze_stress_and_trauma(
        input_text=payload.input_text or "",
        answers=payload.answers
    )

    return AIAnalysisResponse(**result)


# ============================================================
# VOICE ASSESSMENT
# ============================================================

@router.post(
    "/voice",
    response_model=AIAnalysisResponse
)
async def analyze_voice_assessment(
    transcript: Optional[str] = Form(None),
    language: Optional[str] = Form("en"),
    duration_seconds: Optional[float] = Form(15.0),
    audio_file: Optional[UploadFile] = File(None),
    current_user=Depends(get_current_user)
):

    # ========================================================
    # 1. CHECK AUDIO
    # ========================================================

    if not audio_file:

        raise HTTPException(
            status_code=400,
            detail="Audio file is required"
        )

    # ========================================================
    # 2. READ AUDIO
    # ========================================================

    audio_bytes = await audio_file.read()

    if not audio_bytes:

        raise HTTPException(
            status_code=400,
            detail="Uploaded audio is empty"
        )

    # ========================================================
    # 3. NORMALIZE LANGUAGE
    # ========================================================

    lang = (
        language or "en"
    ).strip().lower()

    print()
    print("=" * 60)
    print("🎙️ VOICE ASSESSMENT")
    print("=" * 60)

    print(
        "📁 File:",
        audio_file.filename
    )

    print(
        "🌐 Language:",
        lang
    )

    # ========================================================
    # 4. TEMPORARY AUDIO FILE
    # ========================================================

    temp_audio_path = None

    try:

        suffix = Path(
            audio_file.filename
            or "recording.webm"
        ).suffix

        if not suffix:
            suffix = ".webm"

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix
        ) as temp_file:

            temp_file.write(audio_bytes)

            temp_audio_path = temp_file.name

        print(
            "📂 Temporary file:",
            temp_audio_path
        )

        # ====================================================
        # 5. BENGALI AUDIO
        # ====================================================

        if lang in {
            "bn",
            "bengali",
            "bangla"
        }:

            print()
            print("🇧🇩 Bengali audio detected")
            print("🤖 Running Bengali emotion SVM...")

            emotion = predict_bengali_emotion(
                temp_audio_path
            )

            emotion = str(
                emotion
            ).lower()

            print(
                "🎭 Bengali Emotion:",
                emotion
            )

            # ------------------------------------------------
            # Run common acoustic analysis also
            # ------------------------------------------------

            result = analyze_voice_acoustics(
                audio_bytes=audio_bytes,
                transcript=transcript,
                duration_seconds=(
                    duration_seconds or 15.0
                ),
                language="bn"
            )

            # ------------------------------------------------
            # Replace/add Bengali emotion indicator
            # ------------------------------------------------

            result["indicators"] = [
                {
                    "indicator": (
                        "Detected vocal emotion: "
                        f"{emotion.upper()}"
                    ),
                    "severity": "MEDIUM",
                    "confidence": 0.0,
                }
            ]

            # ------------------------------------------------
            # Add emotion to speech metrics
            # ------------------------------------------------

            if "speech_metrics" not in result:
                result["speech_metrics"] = {}

            result["speech_metrics"][
                "detectedEmotion"
            ] = emotion

            print(
                "✅ Bengali emotion analysis completed"
            )

            print("=" * 60)

            return AIAnalysisResponse(
                **result
            )

        # ====================================================
        # 6. HINDI / ENGLISH / OTHER AUDIO
        # ====================================================

        print()
        print(
            "🎙️ Using existing voice analyzer"
        )

        print(
            "🌐 Processing language:",
            lang
        )

        result = analyze_voice_acoustics(
            audio_bytes=audio_bytes,
            transcript=transcript,
            duration_seconds=(
                duration_seconds or 15.0
            ),
            language=lang
        )

        print(
            "✅ Voice analysis completed"
        )

        print("=" * 60)

        return AIAnalysisResponse(
            **result
        )

    # ========================================================
    # 7. ERROR HANDLING
    # ========================================================

    except HTTPException:
        raise

    except Exception as e:

        print()
        print("=" * 60)
        print("❌ VOICE ANALYSIS ERROR")
        print("=" * 60)

        print(
            "Error Type:",
            type(e).__name__
        )

        print(
            "Error:",
            str(e)
        )

        print("=" * 60)

        raise HTTPException(
            status_code=500,
            detail=(
                "Voice analysis failed: "
                f"{str(e)}"
            )
        )

    # ========================================================
    # 8. DELETE TEMPORARY FILE
    # ========================================================

    finally:

        if temp_audio_path:

            try:

                os.remove(
                    temp_audio_path
                )

                print(
                    "🗑️ Temporary audio deleted"
                )

            except Exception:
                pass


# ============================================================
# ADAPTIVE AI CONVERSATIONAL ASSESSMENT
# ============================================================


# ------------------------------------------------------------
# Conversation Start
# ------------------------------------------------------------

@router.post(
    "/conversation/start",
    response_model=ConversationMessageResponse
)
def start_conversation(
    payload: ConversationStartRequest,
    current_user=Depends(get_current_user)
):

    session_id = (
        f"conv-{uuid.uuid4().hex[:10]}"
    )

    lang = payload.language or "en"

    greeting = {

        "en": (
            "Hello, I'm your confidential AI assistant. "
            "I'm here to listen and help. "
            "You can share only what you're comfortable sharing. "
            "How are you feeling right now, and what is happening?"
        ),

        "hi": (
            "नमस्ते, मैं आपका गोपनीय एआई सहायक हूँ। "
            "मैं यहाँ सुनने और मदद करने के लिए हूँ। "
            "आप केवल वही साझा कर सकते हैं जिसे साझा करने में "
            "आप सहज महसूस करते हैं। "
            "आप अभी कैसा महसूस कर रहे हैं और क्या हो रहा है?"
        ),

        "hinglish": (
            "Hello, main aapka confidential AI assistant hoon. "
            "Main yahan sunne aur help karne ke liye hoon. "
            "Aap sirf wahi share kar sakte hain "
            "jisme aap comfortable hain. "
            "Aap abhi kaisa feel kar rahe hain aur kya ho raha hai?"
        )

    }.get(
        lang,
        (
            "Hello, I'm your confidential AI assistant. "
            "I'm here to listen and help. "
            "You can share only what you're comfortable sharing. "
            "How are you feeling right now, and what is happening?"
        )
    )

    return ConversationMessageResponse(
        session_id=session_id,
        ai_response=greeting,
        stage="GREETING",
        progress=10,
        is_emergency=False,
        is_completed=False,
        quick_options=[
            "I need help immediately",
            "I feel unsafe",
            "I want to report an incident",
            "Prefer not to answer"
        ],
        detected_signals={
            "svi_score": 20.0,
            "risk_level": "LOW"
        }
    )


# ------------------------------------------------------------
# Conversation Message
# ------------------------------------------------------------

@router.post(
    "/conversation/message",
    response_model=ConversationMessageResponse
)
def process_conversation_message(
    payload: ConversationMessageRequest,
    current_user=Depends(get_current_user)
):

    res = generate_adaptive_response(
        session_id=payload.session_id,
        user_message=payload.user_message,
        language=payload.language or "en",
        current_stage=(
            payload.current_stage
            or "CONVERSATION"
        ),
        question_id=payload.question_id,
        answered_question_ids=(
            payload.answered_question_ids
        ),
        answers=payload.answers
    )

    return ConversationMessageResponse(
        **res
    )


# ------------------------------------------------------------
# Safety Flow
# ------------------------------------------------------------

@router.post(
    "/conversation/safety",
    response_model=ConversationMessageResponse
)
def process_safety_flow(
    payload: ConversationMessageRequest,
    current_user=Depends(get_current_user)
):

    res = generate_adaptive_response(
        session_id=payload.session_id,
        user_message=(
            payload.user_message
            or "I feel unsafe"
        ),
        language=payload.language or "en",
        current_stage="SAFETY_ASSESSMENT",
        question_id=payload.question_id,
        answered_question_ids=(
            payload.answered_question_ids
        ),
        answers=payload.answers
    )

    return ConversationMessageResponse(
        **res
    )


# ------------------------------------------------------------
# Incident Flow
# ------------------------------------------------------------

@router.post(
    "/conversation/incident",
    response_model=ConversationMessageResponse
)
def process_incident_flow(
    payload: ConversationMessageRequest,
    current_user=Depends(get_current_user)
):

    res = generate_adaptive_response(
        session_id=payload.session_id,
        user_message=(
            payload.user_message
            or "I want to report an incident"
        ),
        language=payload.language or "en",
        current_stage="INCIDENT_REPORT",
        question_id=payload.question_id,
        answered_question_ids=(
            payload.answered_question_ids
        ),
        answers=payload.answers
    )

    return ConversationMessageResponse(
        **res
    )


# ------------------------------------------------------------
# Conversation Complete
# ------------------------------------------------------------

@router.post(
    "/conversation/complete"
)
def complete_conversation(
    payload: ConversationCompleteRequest,
    current_user=Depends(get_current_user)
):

    analysis = analyze_stress_and_trauma(
        input_text=payload.full_narrative,
        answers=payload.safety_answers
    )

    return {
        "status": "completed",

        "session_id": payload.session_id,

        "summary": {

            "reported_concerns":
                payload.full_narrative,

            "safety_status":
                (
                    "Safety Concern Level: "
                    f"{analysis['risk_level']}"
                ),

            "svi_score":
                analysis["svi_score"],

            "key_observations": [
                ind["indicator"]
                for ind in analysis["indicators"]
            ],

            "recommended_steps":
                analysis["recommendations"],

            "disclaimer":
                analysis["disclaimer"]
        }
    }


# ============================================================
# PATIENT SELF-ASSESSMENT
# ============================================================


# ------------------------------------------------------------
# Create Self Assessment
# ------------------------------------------------------------

@router.post(
    "",
    response_model=PatientSelfAssessmentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_patient_self_assessment(
    payload: PatientSelfAssessmentCreateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    score, category = (
        compute_self_assessment_score(
            payload
        )
    )

    assessment = PatientSelfAssessment(

        user_id=current_user.id,

        mood=payload.mood,

        stress_level=payload.stress_level,

        anxiety_level=payload.anxiety_level,

        energy_level=payload.energy_level,

        sleep_hours=payload.sleep_hours,

        sleep_quality=payload.sleep_quality,

        appetite=payload.appetite,

        concentration=payload.concentration,

        fatigue_frequency=(
            payload.fatigue_frequency
        ),

        symptoms=payload.symptoms,

        main_concern=(
            payload.main_concern or ""
        ),

        additional_notes=(
            payload.additional_notes
        ),

        score=score,

        category=category,
    )

    db.add(assessment)

    db.commit()

    db.refresh(assessment)

    return assessment


# ------------------------------------------------------------
# Get All Self Assessments
# ------------------------------------------------------------

@router.get(
    "",
    response_model=List[
        PatientSelfAssessmentResponse
    ]
)
def get_patient_self_assessments(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    assessments = (
        db.query(
            PatientSelfAssessment
        )
        .filter(
            PatientSelfAssessment.user_id
            == current_user.id
        )
        .order_by(
            PatientSelfAssessment.created_at.desc()
        )
        .all()
    )

    return assessments


# ------------------------------------------------------------
# Get Self Assessment By ID
# ------------------------------------------------------------

@router.get(
    "/{assessment_id}",
    response_model=PatientSelfAssessmentResponse
)
def get_patient_self_assessment_by_id(
    assessment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    assessment = (
        db.query(
            PatientSelfAssessment
        )
        .filter(
            PatientSelfAssessment.id
            == assessment_id
        )
        .first()
    )

    if not assessment:

        raise HTTPException(
            status_code=404,
            detail="Assessment record not found"
        )

    # --------------------------------------------------------
    # Authorization
    # --------------------------------------------------------

    if (
        assessment.user_id != current_user.id
        and current_user.role
        not in [
            "ADMIN",
            "OFFICER",
            "COUNSELLOR"
        ]
    ):

        raise HTTPException(
            status_code=403,
            detail=(
                "Unauthorized access "
                "to this assessment"
            )
        )

    return assessment
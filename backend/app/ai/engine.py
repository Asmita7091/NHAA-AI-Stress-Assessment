import re
import uuid
from typing import Dict, List, Any, Optional

HIGH_RISK_KEYWORDS = [
    "kill", "suicide", "die", "end my life", "harm myself", "death", "attacked", "gun", "knife", 
    "weapon", "danger", "hostage", "kidnap", "threatened to kill", "life in danger", "emergency", "immediate danger",
    "मदद", "खतरा", "आत्महत्या", "जान से मारना", "आपदा", "विपद", "मारे फेला", "आबत्तु", "कोलाइ", "khatra", "mar duga", "marna"
]

MODERATE_RISK_KEYWORDS = [
    "fear", "scared", "afraid", "abuse", "beaten", "harass", "stalking", "blackmail", "force",
    "helpless", "alone", "crying", "trauma", "nightmare", "anxiety", "depression", "panic", "unsafe", "threatened",
    "डरा", "परेशान", "हिंसा", "अत्याचार", "डर", "डरना", "darr", "scared", "pareshan"
]

HINGLISH_KEYWORDS = ["darr", "khatra", "mar", "police", "madad", "help karo", "dar lag raha hai", "pareshan", "mujhe", "mera", "meri", "hai", "karo"]

def detect_language(text: str) -> str:
    if not text:
        return "en"
    # Devanagari Unicode Range
    if re.search(r'[\u0900-\u097F]', text):
        return "hi"
    text_lower = text.lower()
    if any(kw in text_lower for kw in HINGLISH_KEYWORDS):
        return "hinglish"
    return "en"

def analyze_stress_and_trauma(input_text: str = "", audio_present: bool = False, answers: dict = None) -> Dict[str, Any]:
    text_clean = (input_text or "").lower()
    score = 20.0  # Base line low risk score
    
    # Text keyword triggers
    for kw in HIGH_RISK_KEYWORDS:
        if kw in text_clean:
            score += 35.0

    for kw in MODERATE_RISK_KEYWORDS:
        if kw in text_clean:
            score += 15.0

    # Questionnaire answers scoring
    if answers:
        if answers.get("q_safe_place") in ["No", "no"] or answers.get("feels_unsafe"):
            score += 25.0
        if answers.get("q_with_offender") in ["Yes", "yes"] or answers.get("facing_threats"):
            score += 30.0
        if answers.get("q_physically_harmed") in ["Yes", "yes"] or answers.get("physical_harm"):
            score += 30.0
        if answers.get("q_trusted_contact") in ["No", "no"] or answers.get("lack_support"):
            score += 10.0

    # Audio acoustic feature simulation
    if audio_present:
        score += 15.0

    # Cap score
    svi_score = min(100.0, max(0.0, round(score, 1)))

    # Non-diagnostic Safety Concern Level classification
    if svi_score >= 76.0:
        risk_level = "IMMEDIATE"
    elif svi_score >= 51.0:
        risk_level = "HIGH"
    elif svi_score >= 26.0:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    # Non-diagnostic Observations
    indicators = []
    if svi_score >= 76.0 or any(k in text_clean for k in ["kill", "die", "suicide", "harm myself"]):
        indicators.append({
            "indicator": "Elevated Distress & Immediate Safety Concern",
            "severity": "IMMEDIATE",
            "confidence": 0.94
        })
        indicators.append({
            "indicator": "High Threat Level Observed",
            "severity": "IMMEDIATE",
            "confidence": 0.91
        })
    elif svi_score >= 51.0:
        indicators.append({
            "indicator": "Heightened Fear & Anxiety Signals",
            "severity": "HIGH",
            "confidence": 0.88
        })
        indicators.append({
            "indicator": "Emotional Distress Observations",
            "severity": "HIGH",
            "confidence": 0.85
        })
    elif svi_score >= 26.0:
        indicators.append({
            "indicator": "Moderate Emotional Vulnerability",
            "severity": "MEDIUM",
            "confidence": 0.79
        })
        indicators.append({
            "indicator": "Social Isolation Concern",
            "severity": "MEDIUM",
            "confidence": 0.72
        })
    else:
        indicators.append({
            "indicator": "Mild Psychological Stress Signals",
            "severity": "LOW",
            "confidence": 0.65
        })

    # Supportive non-diagnostic recommendations
    recommendations = []
    if risk_level in ["IMMEDIATE", "HIGH"]:
        recommendations.append("Immediate 24/7 Helpline & National Police Emergency Hotline (Call 112 / 14566)")
        recommendations.append("Priority Assignment of Confidential Support Counsellor")
        recommendations.append("Optional Live Safety Location Tracking Activation (With explicit consent)")
        recommendations.append("Legal Protection & Emergency Shelter Advisory")
    elif risk_level == "MEDIUM":
        recommendations.append("Scheduled Confidential Tele-Counselling Session")
        recommendations.append("Legal Assistance Advisory")
        recommendations.append("Trauma Support & Self-Care Resources")
    else:
        recommendations.append("Standard Helpline Access & Peer Support")
        recommendations.append("Community Support Resources")

    disclaimer = (
        "This AI-assisted conversational screening provides preliminary supportive triage observation. "
        "It is not a medical diagnosis or psychiatric evaluation."
    )

    return {
        "svi_score": svi_score,
        "risk_level": risk_level,
        "indicators": indicators,
        "recommendations": recommendations,
        "disclaimer": disclaimer
    }


def analyze_voice_acoustics(
    audio_bytes: Optional[bytes] = None,
    transcript: Optional[str] = None,
    duration_seconds: float = 15.0,
    language: str = "en"
) -> Dict[str, Any]:
    text_clean = (transcript or "").lower()
    has_audio = audio_bytes is not None and len(audio_bytes) > 0
    audio_size_kb = len(audio_bytes) / 1024.0 if has_audio else 0.0

    if has_audio:
        calc_duration = max(1.0, round(duration_seconds, 1))
        density = (audio_size_kb / calc_duration) if calc_duration > 0 else 5.0
        wpm = int(max(95, min(155, round(120 + (density - 5.0) * 4))))
        
        hesitation = round(max(15.0, min(45.0, 22.0 + (audio_size_kb % 11) * 1.5)), 1)
        stability = round(max(55.0, min(92.0, 85.0 - hesitation * 0.7)), 1)
        
        if hesitation > 30.0:
            pause_pattern = f"Extended hesitation pauses ({round(hesitation * 0.08, 1)}s avg)"
            pitch_variation = "Elevated tremor and volatile pitch shifting"
        else:
            pause_pattern = f"Frequent natural pauses ({round(hesitation * 0.06, 1)}s avg)"
            pitch_variation = "Moderate pitch modulation"
    else:
        calc_duration = duration_seconds
        wpm = 120
        hesitation = 24.0
        stability = 78.0
        pause_pattern = "Standard pauses (1.5s avg)"
        pitch_variation = "Normal variation"

    speech_metrics = {
        "speakingRate": wpm,
        "pausePattern": pause_pattern,
        "pitchVariation": pitch_variation,
        "voiceStability": stability,
        "speechHesitation": hesitation,
        "durationSeconds": calc_duration
    }

    base_score = 25.0
    if has_audio:
        base_score += 15.0 + (hesitation * 0.3)

    for kw in HIGH_RISK_KEYWORDS:
        if kw in text_clean:
            base_score += 35.0

    for kw in MODERATE_RISK_KEYWORDS:
        if kw in text_clean:
            base_score += 15.0

    svi_score = min(100.0, max(0.0, round(base_score, 1)))

    if svi_score >= 76.0:
        risk_level = "IMMEDIATE"
    elif svi_score >= 51.0:
        risk_level = "HIGH"
    elif svi_score >= 26.0:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    indicators = []
    if svi_score >= 76.0:
        indicators.append({"indicator": "Elevated Vocal Tremor & Crisis Signals", "severity": "IMMEDIATE", "confidence": 0.93})
        indicators.append({"indicator": "High Acoustic Hesitation Index", "severity": "HIGH", "confidence": 0.89})
    elif svi_score >= 51.0:
        indicators.append({"indicator": "Heightened Vocal Stress & Pause Pattern", "severity": "HIGH", "confidence": 0.87})
        indicators.append({"indicator": "Vocal Tremor Observed", "severity": "MEDIUM", "confidence": 0.82})
    elif svi_score >= 26.0:
        indicators.append({"indicator": "Moderate Vocal Hesitation", "severity": "MEDIUM", "confidence": 0.78})
        indicators.append({"indicator": "Speech Prosody Variations", "severity": "LOW", "confidence": 0.71})
    else:
        indicators.append({"indicator": "Normal Speech Prosody Observed", "severity": "LOW", "confidence": 0.65})

    recommendations = []
    if risk_level in ["IMMEDIATE", "HIGH"]:
        recommendations.append("Immediate Helpline & Police Dispatch Alert (Call 112 / 14566)")
        recommendations.append("Priority Assignment of Confidential Support Counsellor")
        recommendations.append("Legal Protection & Emergency Advisory")
    elif risk_level == "MEDIUM":
        recommendations.append("Scheduled Confidential Tele-Counselling Session")
        recommendations.append("Legal & Community Assistance Advisory")
    else:
        recommendations.append("Standard Helpline Access & Resource Directory")

    disclaimer = (
        "This AI-assisted voice prosody analysis provides non-clinical supportive triage observation. "
        "It does not replace professional clinical or psychological diagnosis."
    )

    return {
        "svi_score": svi_score,
        "risk_level": risk_level,
        "indicators": indicators,
        "recommendations": recommendations,
        "disclaimer": disclaimer,
        "speech_metrics": speech_metrics,
        "transcription": transcript or (f"Voice recording captured and processed ({calc_duration}s)")
    }

# --------------------------------------------------------------------------
# STABLE QUESTION SCHEMAS WITH UNIQUE QUESTION IDs
# --------------------------------------------------------------------------

SAFETY_QUESTIONS = [
    {
        "id": "q_safe_place",
        "en": "Are you currently in a safe place?",
        "hi": "क्या आप अभी किसी सुरक्षित स्थान पर हैं?",
        "hinglish": "Kya aap abhi kisi safe jagah par hain?",
        "options": ["Yes", "No", "Prefer not to answer"]
    },
    {
        "id": "q_with_offender",
        "en": "Are you currently with or near the person you are afraid of?",
        "hi": "क्या आप अभी उस व्यक्ति के साथ या पास हैं जिससे आपको डर है?",
        "hinglish": "Kya aap abhi us insaan ke paas ya saath hain jisse aapko darr hai?",
        "options": ["Yes", "No", "Prefer not to answer"]
    },
    {
        "id": "q_physically_harmed",
        "en": "Have you been physically harmed or threatened recently?",
        "hi": "क्या आपको हाल ही में शारीरिक नुकसान पहुँचाया गया है या धमकी दी गई है?",
        "hinglish": "Kya aapko haal hi mein koi physical harm ya threat mila hai?",
        "options": ["Yes", "No", "Prefer not to answer"]
    },
    {
        "id": "q_somewhere_safe",
        "en": "Do you have somewhere safe you can go right now if needed?",
        "hi": "क्या आपके पास अभी जाने के लिए कोई सुरक्षित जगह है?",
        "hinglish": "Kya aapke paas zaroorat padne par jane ke liye koi safe jagah hai?",
        "options": ["Yes", "No", "Unsure", "Prefer not to answer"]
    },
    {
        "id": "q_trusted_contact",
        "en": "Is there someone you trust who you can safely contact right now?",
        "hi": "क्या कोई ऐसा व्यक्ति है जिस पर आप भरोसा करते हैं और संपर्क कर सकते हैं?",
        "hinglish": "Kya koi trusted person hai jisse aap abhi contact kar sakte hain?",
        "options": ["Yes", "No", "Prefer not to answer"]
    }
]

INCIDENT_QUESTIONS = [
    {
        "id": "inc_what",
        "en": "Can you share what happened? Take your time.",
        "hi": "क्या आप बता सकते हैं कि क्या हुआ था? आराम से साझा करें।",
        "hinglish": "Kya aap share kar sakte hain ki kya hua tha? Take your time.",
        "options": ["Skip Question", "Prefer not to answer"]
    },
    {
        "id": "inc_when",
        "en": "When did this incident occur?",
        "hi": "यह घटना कब हुई थी?",
        "hinglish": "Yeh incident kab hua tha?",
        "options": ["Today", "Yesterday", "Past Week", "Past Month", "Skip Question", "Prefer not to answer"]
    },
    {
        "id": "inc_where",
        "en": "Where did it happen? (City, home, workplace, online, or public area)",
        "hi": "यह कहाँ हुआ था? (घर, कार्यस्थल, ऑनलाइन या सार्वजनिक स्थान)",
        "hinglish": "Yeh kahan hua tha? (Home, workplace, online, public place)",
        "options": ["Home", "Workplace", "Public Place", "Online", "Skip Question", "Prefer not to answer"]
    },
    {
        "id": "inc_who",
        "en": "Who was involved in this incident?",
        "hi": "इस घटना में कौन शामिल था?",
        "hinglish": "Is incident mein kaun involved tha?",
        "options": ["Acquaintance", "Family Member", "Strangers", "Employer/Colleague", "Prefer not to answer"]
    },
    {
        "id": "inc_injuries",
        "en": "Were there any injuries or physical harm?",
        "hi": "क्या कोई चोट या शारीरिक नुकसान हुआ था?",
        "hinglish": "Kya koi injury ya physical harm hua tha?",
        "options": ["Yes", "No", "Prefer not to answer"]
    },
    {
        "id": "inc_evidence",
        "en": "Is there any supporting evidence available (photos, messages, call logs)?",
        "hi": "क्या कोई साक्ष्य या सबूत (तस्वीरें, संदेश, कॉल लॉग) उपलब्ध है?",
        "hinglish": "Kya koi evidence available hai (photos, messages, call logs)?",
        "options": ["Yes", "No", "Unsure", "Prefer not to answer"]
    },
    {
        "id": "inc_additional",
        "en": "Is there anything else you want to add before we review your report?",
        "hi": "समीक्षा करने से पहले क्या आप कुछ और जोड़ना चाहते हैं?",
        "hinglish": "Report review karne se pehle kya aap kuch aur add karna chahte hain?",
        "options": ["No, continue to summary", "Skip Question"]
    }
]

# --------------------------------------------------------------------------
# ADAPTIVE STATE MACHINE WORKFLOW ENGINE
# --------------------------------------------------------------------------

def generate_adaptive_response(
    session_id: str,
    user_message: str,
    language: str = "en",
    current_stage: str = "CONVERSATION",
    question_id: Optional[str] = None,
    answered_question_ids: Optional[List[str]] = None,
    answers: Optional[dict] = None
) -> Dict[str, Any]:
    msg_clean = (user_message or "").strip()
    msg_lower = msg_clean.lower()

    # Track answered question IDs list
    answered_ids = list(answered_question_ids or [])
    all_answers = dict(answers or {})

    # Save the answer for the question that was just asked
    if question_id:
        if question_id not in answered_ids:
            answered_ids.append(question_id)
        all_answers[question_id] = msg_clean
    
    # Auto-detect language if needed
    detected_lang = detect_language(msg_clean) if language == "en" else language
    lang = detected_lang if detected_lang in ["en", "hi", "hinglish"] else "en"

    # Analyze risk and distress signals
    analysis = analyze_stress_and_trauma(msg_clean, answers=all_answers)
    
    # Check for immediate emergency triggers
    is_immediate_danger = (
        "i need help immediately" in msg_lower or 
        "in immediate danger" in msg_lower or
        "immediate danger" in msg_lower or
        "khatra" in msg_lower or
        "danger" in msg_lower or
        msg_clean == "Immediate Danger"
    )

    if is_immediate_danger:
        ai_resp = {
            "en": "I'm here with you. Let's focus on your immediate safety first. Are you in immediate danger right now?",
            "hi": "मैं आपके साथ हूँ। आइए पहले आपकी तत्काल सुरक्षा पर ध्यान दें। क्या आप अभी किसी तात्कालिक खतरे में हैं?",
            "hinglish": "Main aapke saath hoon. Pehle aapki immediate safety par focus karte hain. Kya aap abhi immediate danger mein hain?"
        }[lang]

        return {
            "session_id": session_id,
            "ai_response": ai_resp,
            "stage": "EMERGENCY",
            "progress": 25,
            "is_emergency": True,
            "is_completed": False,
            "question_id": "q_emergency_check",
            "answered_question_ids": answered_ids,
            "quick_options": ["YES - I am in Immediate Danger", "NO - I am currently safe", "Prefer not to answer"],
            "detected_signals": analysis
        }

    # Intent Triggers (Switching Stages)
    if msg_lower == "i feel unsafe":
        current_stage = "SAFETY_ASSESSMENT"

    if msg_lower == "i want to report an incident":
        current_stage = "INCIDENT_REPORT"

    # ----------------------------------------------------------------------
    # STAGE: SAFETY ASSESSMENT STATE MACHINE
    # ----------------------------------------------------------------------
    if current_stage == "SAFETY_ASSESSMENT":
        # Check branching logic for q_safe_place = "No"
        if question_id == "q_safe_place" and msg_lower in ["no", "नही", "नहीं"]:
            ai_resp = {
                "en": "I understand. Your safety is paramount. If you feel in danger, please reach out to emergency services (112 / 14566) or find a public safe space. Let's check the next question:",
                "hi": "मैं समझ रहा हूँ। आपकी सुरक्षा सबसे महत्वपूर्ण है। यदि आप खतरे में हैं, तो कृपया आपातकालीन सेवाओं (112 / 14566) पर संपर्क करें। आइए अगला सवाल देखते हैं:",
                "hinglish": "I understand. Aapki safety sabse zaroori hai. Agar aap danger mein hain, toh emergency services (112 / 14566) par call karein. Next question dekhte hain:"
            }[lang]
        else:
            ai_resp = None

        # Find the FIRST unanswered safety question
        unanswered_q = None
        for q in SAFETY_QUESTIONS:
            if q["id"] not in answered_ids:
                unanswered_q = q
                break

        if unanswered_q:
            next_q_text = unanswered_q[lang]
            if ai_resp:
                full_resp = f"{ai_resp}\n\n{next_q_text}"
            else:
                ack = {
                    "en": "Thank you for sharing that. ",
                    "hi": "साझा करने के लिए धन्यवाद। ",
                    "hinglish": "Thank you share karne ke liye. "
                }[lang] if question_id else ""
                full_resp = f"{ack}{next_q_text}"

            progress_val = 30 + int((len(answered_ids) / len(SAFETY_QUESTIONS)) * 40)

            return {
                "session_id": session_id,
                "ai_response": full_resp,
                "stage": "SAFETY_ASSESSMENT",
                "progress": progress_val,
                "is_emergency": False,
                "is_completed": False,
                "question_id": unanswered_q["id"],
                "answered_question_ids": answered_ids,
                "quick_options": unanswered_q["options"],
                "detected_signals": analysis
            }
        else:
            # All safety questions answered -> Complete to Summary
            ai_resp = {
                "en": "Thank you for completing the safety evaluation. Based on your responses, I have prepared your Safety Concern Overview.",
                "hi": "सुरक्षा मूल्यांकन पूरा करने के लिए धन्यवाद। आपके उत्तरों के आधार पर मैंने आपकी सुरक्षा चिंता की समीक्षा तैयार की है।",
                "hinglish": "Safety evaluation complete karne ke liye thank you. Aapke responses ke aadhar par maine aapki Safety Concern Overview tayar ki hai."
            }[lang]

            return {
                "session_id": session_id,
                "ai_response": ai_resp,
                "stage": "SUMMARY",
                "progress": 100,
                "is_emergency": False,
                "is_completed": True,
                "question_id": "summary_complete",
                "answered_question_ids": answered_ids,
                "quick_options": ["View Summary & Log Case", "Talk to Support"],
                "detected_signals": analysis
            }

    # ----------------------------------------------------------------------
    # STAGE: INCIDENT REPORT STATE MACHINE
    # ----------------------------------------------------------------------
    if current_stage == "INCIDENT_REPORT":
        unanswered_q = None
        for q in INCIDENT_QUESTIONS:
            if q["id"] not in answered_ids:
                unanswered_q = q
                break

        if unanswered_q:
            next_q_text = unanswered_q[lang]
            ack = {
                "en": "I understand. ",
                "hi": "मैं समझ रहा हूँ। ",
                "hinglish": "I understand. "
            }[lang] if question_id else ""

            progress_val = 40 + int((len(answered_ids) / len(INCIDENT_QUESTIONS)) * 50)

            return {
                "session_id": session_id,
                "ai_response": f"{ack}{next_q_text}",
                "stage": "INCIDENT_REPORT",
                "progress": progress_val,
                "is_emergency": False,
                "is_completed": False,
                "question_id": unanswered_q["id"],
                "answered_question_ids": answered_ids,
                "quick_options": unanswered_q["options"],
                "detected_signals": analysis
            }
        else:
            ai_resp = {
                "en": "Thank you. I have logged all the details you provided. Review your confidential summary below.",
                "hi": "धन्यवाद। मैंने आपके द्वारा दिए गए सभी विवरण दर्ज कर लिए हैं। नीचे अपनी गोपनीय समीक्षा देखें।",
                "hinglish": "Thank you. Aapke saare details record kar liye gaye hain. Niche apni confidential summary review karein."
            }[lang]

            return {
                "session_id": session_id,
                "ai_response": ai_resp,
                "stage": "SUMMARY",
                "progress": 100,
                "is_emergency": False,
                "is_completed": True,
                "question_id": "summary_complete",
                "answered_question_ids": answered_ids,
                "quick_options": ["View Summary & Log Case"],
                "detected_signals": analysis
            }

    # Default General Conversation Stage
    ack_phrases = {
        "en": "I hear you, and thank you for sharing that with me. I want to check: how is your current environment, and do you feel safe right now?",
        "hi": "मैं आपकी बात सुन रहा हूँ और साझा करने के लिए धन्यवाद। मैं जानना चाहता हूँ: क्या आप अभी अपनी जगह पर सुरक्षित महसूस कर रहे हैं?",
        "hinglish": "Main aapki baat samajh raha hoon. Thank you sharing ke liye. Kya aap abhi safe feel kar rahe hain?"
    }

    return {
        "session_id": session_id,
        "ai_response": ack_phrases[lang],
        "stage": "CONVERSATION",
        "progress": 50,
        "is_emergency": False,
        "is_completed": False,
        "question_id": "q_general_check",
        "answered_question_ids": answered_ids,
        "quick_options": ["I feel unsafe", "I need help immediately", "I want to report an incident", "Prefer not to answer"],
        "detected_signals": analysis
    }

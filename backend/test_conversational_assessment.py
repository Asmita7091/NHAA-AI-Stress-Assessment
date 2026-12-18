import sys
import urllib.request
import urllib.parse
import json
import time

sys.stdout.reconfigure(encoding='utf-8')
BASE_URL = "http://127.0.0.1:8000"

def post_json(endpoint, data, headers=None):
    url = f"{BASE_URL}{endpoint}"
    req_headers = {'Content-Type': 'application/json'}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=req_headers, method='POST')
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        err_body = e.read().decode('utf-8')
        try:
            return e.code, json.loads(err_body)
        except Exception:
            return e.code, {"detail": err_body}

def get_auth_token():
    # Register test user or login
    test_email = f"conv_tester_{int(time.time())}@example.com"
    test_phone = f"+91 95555{int(time.time()) % 100000:05d}"
    signup_payload = {
        "full_name": "Conv Tester",
        "date_of_birth": "1996-03-21",
        "address": "Delhi, India",
        "contact_number": test_phone,
        "email": test_email,
        "password": "TestPassword123!",
        "confirm_password": "TestPassword123!",
        "gender": "Female",
        "occupation": "Analyst",
        "terms_accepted": True,
        "privacy_accepted": True
    }
    status, res = post_json("/api/auth/signup", signup_payload)
    if status == 200:
        return res["access_token"]
    status, res = post_json("/api/auth/login", {"email_or_phone": test_email, "password": "TestPassword123!"})
    return res["access_token"]

def run_conversational_tests():
    print("==================================================")
    print("TESTING TRAUMA-INFORMED AI CONVERSATIONAL SYSTEM")
    print("==================================================")

    token = get_auth_token()
    auth_headers = {"Authorization": f"Bearer {token}"}
    print("[AUTH] Successfully authenticated test session token")

    # TEST A: Start Conversation & Normal Greeting
    print("\n[TEST A] Start Conversation -> Empathetic Greeting")
    status, res = post_json("/api/assessments/conversation/start", {"language": "en"}, auth_headers)
    assert status == 200, f"Start failed: {res}"
    session_id = res["session_id"]
    assert "confidential AI assistant" in res["ai_response"]
    assert res["stage"] == "GREETING"
    print(f"  -> Session Created: {session_id}")
    print(f"  -> Greeting Response: {res['ai_response']}")

    # TEST B: "I need help immediately"
    print("\n[TEST B] User selects 'I need help immediately'")
    status, res = post_json("/api/assessments/conversation/message", {
        "session_id": session_id,
        "user_message": "I need help immediately",
        "language": "en"
    }, auth_headers)
    assert status == 200
    assert res["is_emergency"] is True
    assert res["stage"] == "EMERGENCY"
    print(f"  -> Emergency Triggered: {res['ai_response']}")

    # TEST C: "I feel unsafe" (Safety Flow)
    print("\n[TEST C] User selects 'I feel unsafe'")
    status, res = post_json("/api/assessments/conversation/safety", {
        "session_id": session_id,
        "user_message": "I feel unsafe",
        "language": "en"
    }, auth_headers)
    assert status == 200
    assert res["stage"] == "SAFETY_ASSESSMENT"
    print(f"  -> Safety Assessment Stage: {res['ai_response']}")

    # TEST D: "I want to report an incident" (Incident Flow)
    print("\n[TEST D] User selects 'I want to report an incident'")
    status, res = post_json("/api/assessments/conversation/incident", {
        "session_id": session_id,
        "user_message": "I want to report an incident",
        "language": "en"
    }, auth_headers)
    assert status == 200
    assert res["stage"] == "INCIDENT_REPORT"
    print(f"  -> Incident Report Stage: {res['ai_response']}")

    # TEST E: Immediate Danger Detection
    print("\n[TEST E] User states 'I am in immediate danger right now'")
    status, res = post_json("/api/assessments/conversation/message", {
        "session_id": session_id,
        "user_message": "I am in immediate danger right now",
        "language": "en"
    }, auth_headers)
    assert status == 200
    assert res["is_emergency"] is True
    print(f"  -> Immediate Danger Flagged: {res['ai_response']}")

    # TEST F: Refuse sensitive question ("Prefer not to answer")
    print("\n[TEST F] Sensitive Question Refusal ('Prefer not to answer')")
    status, res = post_json("/api/assessments/conversation/message", {
        "session_id": session_id,
        "user_message": "Prefer not to answer",
        "language": "en",
        "current_stage": "SAFETY_ASSESSMENT"
    }, auth_headers)
    assert status == 200
    assert "Prefer not to answer" not in res["ai_response"] # AI respects & asks next question smoothly
    print(f"  -> Smooth Adaptation on Refusal: {res['ai_response']}")

    # TEST G: Hindi & Hinglish Conversation
    print("\n[TEST G] Hindi & Hinglish Multilingual Support")
    status, res_hi = post_json("/api/assessments/conversation/start", {"language": "hi"}, auth_headers)
    assert status == 200
    assert "गोपनीय एआई सहायक" in res_hi["ai_response"]
    print(f"  -> Hindi Greeting: {res_hi['ai_response']}")

    status, res_hinglish = post_json("/api/assessments/conversation/start", {"language": "hinglish"}, auth_headers)
    assert status == 200
    assert "confidential AI assistant" in res_hinglish["ai_response"]
    print(f"  -> Hinglish Greeting: {res_hinglish['ai_response']}")

    # TEST J: Complete Conversation & Non-Diagnostic Summary
    print("\n[TEST J] Complete Conversation & Generate Summary")
    status, res_complete = post_json("/api/assessments/conversation/complete", {
        "session_id": session_id,
        "full_narrative": "I was threatened and followed near my workplace yesterday.",
        "language": "en"
    }, auth_headers)
    assert status == 200
    summary = res_complete["summary"]
    assert "Safety Concern Level" in summary["safety_status"]
    assert "PTSD" not in json.dumps(summary) # Verify non-diagnostic rule compliance
    assert "diagnosed" not in json.dumps(summary)
    print(f"  -> Non-Diagnostic Summary Generated Successfully!")
    print(f"  -> Safety Status: {summary['safety_status']}")
    print(f"  -> Key Observations: {summary['key_observations']}")

    print("\n==================================================")
    print("ALL CONVERSATIONAL ASSESSMENT TESTS PASSED 100%!")
    print("==================================================")

if __name__ == "__main__":
    run_conversational_tests()

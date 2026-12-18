import sys
import urllib.request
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
    test_email = f"repeat_fix_{int(time.time())}@example.com"
    test_phone = f"+91 94444{int(time.time()) % 100000:05d}"
    signup_payload = {
        "full_name": "Repeat Fix Tester",
        "date_of_birth": "1994-07-14",
        "address": "Mumbai, India",
        "contact_number": test_phone,
        "email": test_email,
        "password": "TestPassword123!",
        "confirm_password": "TestPassword123!",
        "gender": "Female",
        "occupation": "Engineer",
        "terms_accepted": True,
        "privacy_accepted": True
    }
    status, res = post_json("/api/auth/signup", signup_payload)
    if status == 200:
        return res["access_token"]
    status, res = post_json("/api/auth/login", {"email_or_phone": test_email, "password": "TestPassword123!"})
    return res["access_token"]

def verify_no_repeat_bug():
    print("==================================================")
    print("VERIFYING FIX FOR REPEATED QUESTION BUG")
    print("==================================================")

    token = get_auth_token()
    auth_headers = {"Authorization": f"Bearer {token}"}

    # 1. Start Safety Flow
    print("\n[STEP 1] User selects 'I feel unsafe'")
    status, res1 = post_json("/api/assessments/conversation/safety", {
        "session_id": "conv_repeat_test_101",
        "user_message": "I feel unsafe",
        "language": "en"
    }, auth_headers)
    assert status == 200
    q1_id = res1["question_id"]
    ans_ids = res1.get("answered_question_ids", [])
    print(f"  -> AI Question 1 (ID: {q1_id}): {res1['ai_response']}")
    assert q1_id == "q_safe_place", f"Expected q_safe_place, got {q1_id}"

    # 2. User answers "Yes" to Q1
    print("\n[STEP 2] User selects 'Yes' to Question 1 (q_safe_place)")
    status, res2 = post_json("/api/assessments/conversation/message", {
        "session_id": "conv_repeat_test_101",
        "user_message": "Yes",
        "language": "en",
        "current_stage": "SAFETY_ASSESSMENT",
        "question_id": q1_id,
        "answered_question_ids": ans_ids,
        "answers": { q1_id: "Yes" }
    }, auth_headers)
    assert status == 200
    q2_id = res2["question_id"]
    ans_ids = res2.get("answered_question_ids", [])
    print(f"  -> AI Question 2 (ID: {q2_id}): {res2['ai_response']}")
    assert q2_id == "q_with_offender", f"Expected q_with_offender, got {q2_id}"
    assert q2_id != q1_id, "BUG: AI repeated the exact same question!"

    # 3. User answers "Yes" to Q2
    print("\n[STEP 3] User selects 'Yes' to Question 2 (q_with_offender)")
    status, res3 = post_json("/api/assessments/conversation/message", {
        "session_id": "conv_repeat_test_101",
        "user_message": "Yes",
        "language": "en",
        "current_stage": "SAFETY_ASSESSMENT",
        "question_id": q2_id,
        "answered_question_ids": ans_ids,
        "answers": { q1_id: "Yes", q2_id: "Yes" }
    }, auth_headers)
    assert status == 200
    q3_id = res3["question_id"]
    ans_ids = res3.get("answered_question_ids", [])
    print(f"  -> AI Question 3 (ID: {q3_id}): {res3['ai_response']}")
    assert q3_id == "q_physically_harmed", f"Expected q_physically_harmed, got {q3_id}"
    assert q3_id not in [q1_id, q2_id], "BUG: AI repeated a previous question!"

    # 4. User answers "No" to Q3
    print("\n[STEP 4] User selects 'No' to Question 3 (q_physically_harmed)")
    status, res4 = post_json("/api/assessments/conversation/message", {
        "session_id": "conv_repeat_test_101",
        "user_message": "No",
        "language": "en",
        "current_stage": "SAFETY_ASSESSMENT",
        "question_id": q3_id,
        "answered_question_ids": ans_ids,
        "answers": { q1_id: "Yes", q2_id: "Yes", q3_id: "No" }
    }, auth_headers)
    assert status == 200
    q4_id = res4["question_id"]
    ans_ids = res4.get("answered_question_ids", [])
    print(f"  -> AI Question 4 (ID: {q4_id}): {res4['ai_response']}")
    assert q4_id == "q_somewhere_safe", f"Expected q_somewhere_safe, got {q4_id}"

    # 5. User selects "Prefer not to answer" to Q4
    print("\n[STEP 5] User selects 'Prefer not to answer' to Question 4 (q_somewhere_safe)")
    status, res5 = post_json("/api/assessments/conversation/message", {
        "session_id": "conv_repeat_test_101",
        "user_message": "Prefer not to answer",
        "language": "en",
        "current_stage": "SAFETY_ASSESSMENT",
        "question_id": q4_id,
        "answered_question_ids": ans_ids,
        "answers": { q1_id: "Yes", q2_id: "Yes", q3_id: "No", q4_id: "Prefer not to answer" }
    }, auth_headers)
    assert status == 200
    q5_id = res5["question_id"]
    ans_ids = res5.get("answered_question_ids", [])
    print(f"  -> AI Question 5 (ID: {q5_id}): {res5['ai_response']}")
    assert q5_id == "q_trusted_contact", f"Expected q_trusted_contact, got {q5_id}"
    assert q5_id not in [q1_id, q2_id, q3_id, q4_id], "BUG: Question repeated after refusal!"

    print("\n==================================================")
    print("FIX VERIFIED 100%: YES -> SAME QUESTION NO LONGER HAPPENS!")
    print("==================================================")

if __name__ == "__main__":
    verify_no_repeat_bug()

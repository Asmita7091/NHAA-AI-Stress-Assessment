import urllib.request
import urllib.parse
import json
import time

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

def run_e2e_signup_tests():
    print("==================================================")
    print("E2E LIVE SERVER SIGNUP & AUTHENTICATION VERIFICATION")
    print("==================================================")

    # 1. Health check
    req = urllib.request.Request(f"{BASE_URL}/api/health")
    with urllib.request.urlopen(req) as resp:
        assert resp.status == 200
        print("[CHECK 0] Backend API is live on http://127.0.0.1:8000: HEALTHY")

    # ----------------------------------------------------
    # TEST 1: Fill all required fields -> Submit -> Registration succeeds -> User saved in database
    # ----------------------------------------------------
    print("\n[TEST 1] Register new complainant account")
    test_email = f"e2e_user_{int(time.time())}@example.com"
    test_phone = f"+91 98765{int(time.time()) % 100000:05d}"
    test_password = "E2EPassword123!"

    signup_payload = {
        "full_name": "Deepa Sharma",
        "date_of_birth": "1997-04-12",
        "address": "Sector 62, Noida, Uttar Pradesh",
        "contact_number": test_phone,
        "email": test_email,
        "password": test_password,
        "confirm_password": test_password,
        "gender": "Female",
        "occupation": "Private Service",
        "terms_accepted": True,
        "privacy_accepted": True
    }

    status_code, signup_res = post_json("/api/auth/signup", signup_payload)
    assert status_code == 200, f"Registration failed ({status_code}): {signup_res}"
    user_id = signup_res["user"]["id"]
    print(f"  -> Registration Succeeded! User ID: {user_id}, Email: {signup_res['user']['email']}")

    # ----------------------------------------------------
    # TEST 2: Logout -> Login with the same phone/email and password -> Login succeeds
    # ----------------------------------------------------
    print("\n[TEST 2] Login with registered user using Email and Phone")
    status_code, login_email_res = post_json("/api/auth/login", {
        "email_or_phone": test_email,
        "password": test_password
    })
    assert status_code == 200, f"Email Login failed: {login_email_res}"
    print("  -> Login with Email: SUCCESS")

    status_code, login_phone_res = post_json("/api/auth/login", {
        "email_or_phone": test_phone,
        "password": test_password
    })
    assert status_code == 200, f"Phone Login failed: {login_phone_res}"
    print("  -> Login with Phone Number: SUCCESS")

    # ----------------------------------------------------
    # TEST 3: Verify Persistence
    # ----------------------------------------------------
    print("\n[TEST 3] Verify database record persistence")
    from app.database.session import SessionLocal
    from app.models.models import User
    db = SessionLocal()
    db_user = db.query(User).filter(User.id == user_id).first()
    assert db_user is not None, "User missing from SQLite database!"
    assert db_user.email == test_email.lower(), "User email mismatch!"
    db.close()
    print(f"  -> Database Query: Verified user {db_user.email} exists in persistent backend/nhaa_app.db")

    # ----------------------------------------------------
    # TEST 4: Submit invalid signup data -> Show actual validation error instead of generic "Failed to fetch"
    # ----------------------------------------------------
    print("\n[TEST 4] Submit invalid signup data -> Return specific detail message")
    invalid_payload = signup_payload.copy()
    invalid_payload["email"] = "not-an-email"

    status_code, invalid_res = post_json("/api/auth/signup", invalid_payload)
    assert status_code == 422, f"Expected 422 for invalid email, got {status_code}: {invalid_res}"
    print(f"  -> Invalid Email returned 422 with specific detail: {invalid_res['detail']}")

    dup_payload = signup_payload.copy()
    dup_payload["email"] = test_email

    status_code, dup_res = post_json("/api/auth/signup", dup_payload)
    assert status_code == 400, f"Expected 400 for duplicate email, got {status_code}: {dup_res}"
    assert "already exists" in dup_res["detail"]
    print(f"  -> Duplicate Registration returned 400 with specific detail: {dup_res['detail']}")

    print("\n==================================================")
    print("ALL LIVE SIGNUP & AUTHENTICATION VERIFICATION TESTS PASSED!")
    print("==================================================")

if __name__ == "__main__":
    run_e2e_signup_tests()

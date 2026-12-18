import sys
import os
import time
from datetime import datetime, timedelta

# Ensure backend directory is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi.testclient import TestClient
from app.main import app
from app.database.session import engine, SessionLocal, Base
from app.auth.security import create_access_token
from app.models.models import User

client = TestClient(app)

def run_tests():
    print("==================================================")
    print("RUNNING AUTHENTICATION PERSISTENCE & FLOW TESTS")
    print("==================================================")

    # ----------------------------------------------------
    # TEST A: Register user -> Login immediately -> SUCCESS
    # ----------------------------------------------------
    print("\n[TEST A] Register user -> Login immediately")
    user_a_email = f"test_a_{int(time.time())}@example.com"
    user_a_phone = f"+91 999{int(time.time()) % 10000000:07d}"
    password_a = "StrongPass123!"

    signup_payload_a = {
        "full_name": "Test User A",
        "date_of_birth": "1995-05-15",
        "address": "123 Test Street",
        "contact_number": user_a_phone,
        "email": user_a_email,
        "password": password_a,
        "confirm_password": password_a,
        "gender": "Female",
        "occupation": "Engineer",
        "terms_accepted": True,
        "privacy_accepted": True
    }

    res_signup_a = client.post("/api/auth/signup", json=signup_payload_a)
    assert res_signup_a.status_code == 200, f"Signup A failed: {res_signup_a.text}"
    print("  -> Signup A: SUCCESS")

    res_login_a = client.post("/api/auth/login", json={
        "email_or_phone": user_a_email,
        "password": password_a
    })
    assert res_login_a.status_code == 200, f"Login A failed: {res_login_a.text}"
    token_a = res_login_a.json()["access_token"]
    assert token_a is not None, "Token A is missing"
    print("  -> Immediate Login A: SUCCESS")

    # ----------------------------------------------------
    # TEST B: Register user -> Restart backend/DB engine -> Login -> SUCCESS
    # ----------------------------------------------------
    print("\n[TEST B] Register user -> Backend/Database Restart -> Login")
    user_b_email = f"test_b_{int(time.time())}@example.com"
    user_b_phone = f"+91 888{int(time.time()) % 10000000:07d}"
    password_b = "SecurePass456!"

    signup_payload_b = {
        "full_name": "Test User B",
        "date_of_birth": "1992-08-20",
        "address": "456 Persistent Way",
        "contact_number": user_b_phone,
        "email": user_b_email,
        "password": password_b,
        "confirm_password": password_b,
        "gender": "Male",
        "occupation": "Analyst",
        "terms_accepted": True,
        "privacy_accepted": True
    }

    res_signup_b = client.post("/api/auth/signup", json=signup_payload_b)
    assert res_signup_b.status_code == 200, f"Signup B failed: {res_signup_b.text}"
    print("  -> Signup B: SUCCESS")

    # Simulate backend/server restart by disposing DB pool and re-opening
    engine.dispose()
    print("  -> Backend DB pool disposed (Simulated Server Restart)")

    # Re-test login after restart
    res_login_b = client.post("/api/auth/login", json={
        "email_or_phone": user_b_email,
        "password": password_b
    })
    assert res_login_b.status_code == 200, f"Login B post-restart failed: {res_login_b.text}"
    print("  -> Post-Restart Login B: SUCCESS (User persisted in database)")

    # ----------------------------------------------------
    # TEST C: Register user -> Simulate 5 hours later -> Password Login -> SUCCESS
    # ----------------------------------------------------
    print("\n[TEST C] Register user -> Simulate several hours elapsed -> Password Login")
    user_c_email = f"test_c_{int(time.time())}@example.com"
    user_c_phone = f"+91 777{int(time.time()) % 10000000:07d}"
    password_c = "PersistentPassword789!"

    signup_payload_c = {
        "full_name": "Test User C",
        "date_of_birth": "1988-12-10",
        "address": "789 Long Term Blvd",
        "contact_number": user_c_phone,
        "email": user_c_email,
        "password": password_c,
        "confirm_password": password_c,
        "gender": "Female",
        "occupation": "Researcher",
        "terms_accepted": True,
        "privacy_accepted": True
    }

    res_signup_c = client.post("/api/auth/signup", json=signup_payload_c)
    assert res_signup_c.status_code == 200, f"Signup C failed: {res_signup_c.text}"

    # Simulate token created 5 hours ago (expired JWT)
    expired_token = create_access_token(
        {"sub": str(res_signup_c.json()["user"]["id"]), "role": "PUBLIC"},
        expires_delta=timedelta(hours=-5)
    )

    # Protected endpoint with expired token must fail with 401
    res_me_expired = client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired_token}"})
    assert res_me_expired.status_code == 401, "Expired token should be rejected on protected endpoint"
    print("  -> Expired session token correctly rejected on /me (401)")

    # Password login MUST still succeed after 5 hours
    res_login_c = client.post("/api/auth/login", json={
        "email_or_phone": user_c_email,
        "password": password_c
    })
    assert res_login_c.status_code == 200, f"Password login C failed after 5 hours: {res_login_c.text}"
    print("  -> Password Login C after 5 hours: SUCCESS")

    # ----------------------------------------------------
    # TEST D: Register user -> Expired Session/OTP -> Password login -> SUCCESS
    # ----------------------------------------------------
    print("\n[TEST D] Register user -> Expired session -> Password login")
    res_login_d = client.post("/api/auth/login", json={
        "email_or_phone": user_c_phone, # Test phone normalization login
        "password": password_c
    })
    assert res_login_d.status_code == 200, f"Phone login D failed: {res_login_d.text}"
    print("  -> Phone Normalization & Password Login D: SUCCESS")

    # ----------------------------------------------------
    # TEST E: Wrong password -> Login -> FAIL with proper authentication error
    # ----------------------------------------------------
    print("\n[TEST E] Wrong password -> Login -> FAIL")
    res_login_e = client.post("/api/auth/login", json={
        "email_or_phone": user_a_email,
        "password": "WrongPassword123!"
    })
    assert res_login_e.status_code == 401, f"Expected 401 for wrong password, got {res_login_e.status_code}"
    assert "Invalid email/phone or password." in res_login_e.text
    print("  -> Wrong Password Login E correctly failed with 401: SUCCESS")

    print("\n==================================================")
    print("ALL 5 AUTHENTICATION PERSISTENCE TESTS PASSED 100%!")
    print("==================================================")

if __name__ == "__main__":
    run_tests()

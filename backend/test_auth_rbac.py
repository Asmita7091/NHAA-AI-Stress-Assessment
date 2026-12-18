import sys
import os
from fastapi.testclient import TestClient

# Ensure backend root is on Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.main import app
from app.seed import seed_database
from app.database.session import SessionLocal
from app.models.models import User, ApprovedOfficial

def cleanup_test_data():
    db = SessionLocal()
    try:
        db.query(User).filter(User.email.in_(["testpublic@example.com", "vikas.officer@nhaa.gov.in"])).delete(synchronize_session=False)
        off2 = db.query(ApprovedOfficial).filter(ApprovedOfficial.official_id == "OFF-002").first()
        if off2:
            off2.is_used = False
        db.commit()
    finally:
        db.close()

def test_rbac_suite():
    print("--- 1. SEEDING DATABASE & CLEANING TEST DATA ---")
    seed_database()
    cleanup_test_data()

    client = TestClient(app)

    print("\n--- TEST 1: Public Signup & Login ---")
    signup_resp = client.post("/api/auth/signup", json={
        "full_name": "Test Public User",
        "date_of_birth": "1995-05-10",
        "address": "Delhi, India",
        "contact_number": "+91 9998887766",
        "email": "testpublic@example.com",
        "password": "Password123",
        "confirm_password": "Password123",
        "gender": "Female",
        "occupation": "Student",
        "terms_accepted": True,
        "privacy_accepted": True
    })
    print("Signup Status Code:", signup_resp.status_code)
    assert signup_resp.status_code in [200, 400], signup_resp.text

    pub_login = client.post("/api/auth/login", json={
        "email_or_phone": "testpublic@example.com",
        "password": "Password123"
    })
    print("Public Login Status Code:", pub_login.status_code)
    assert pub_login.status_code == 200, pub_login.text
    pub_token = pub_login.json()["access_token"]

    print("\n--- TEST 2: Public User Attempting Official Login ---")
    bad_off_login = client.post("/api/auth/official-login", json={
        "official_id": "testpublic@example.com",
        "password": "Password123"
    })
    print("Public attempting Official Login Status Code:", bad_off_login.status_code)
    print("Error response detail:", bad_off_login.json().get("detail"))
    assert bad_off_login.status_code == 403
    assert "Public users cannot access official portal" in bad_off_login.json().get("detail", "")

    print("\n--- TEST 3: Official Signup with Invalid Official ID ---")
    invalid_id_signup = client.post("/api/auth/official-signup", json={
        "full_name": "Fake Officer",
        "official_id": "FAKE-999",
        "email": "fake@nhaa.gov.in",
        "contact_number": "+91 9000011111",
        "requested_role": "OFFICER",
        "department": "Security",
        "password": "Password123",
        "confirm_password": "Password123"
    })
    print("Invalid Official ID Signup Status Code:", invalid_id_signup.status_code)
    print("Error response detail:", invalid_id_signup.json().get("detail"))
    assert invalid_id_signup.status_code == 400
    assert "Official ID could not be verified" in invalid_id_signup.json().get("detail", "")

    print("\n--- TEST 4: Official Signup with Valid Pre-Approved ID (OFF-002) ---")
    valid_off_signup = client.post("/api/auth/official-signup", json={
        "full_name": "Officer Vikas Kumar",
        "official_id": "OFF-002",
        "email": "vikas.officer@nhaa.gov.in",
        "contact_number": "+91 9888877777",
        "requested_role": "OFFICER",
        "department": "Delhi Protection Unit",
        "password": "OfficerPassword123",
        "confirm_password": "OfficerPassword123"
    })
    print("Valid Official Signup Status Code:", valid_off_signup.status_code)
    assert valid_off_signup.status_code == 200, valid_off_signup.text
    new_officer = valid_off_signup.json()["user"]
    print("New Official User Created:", new_officer["full_name"], "| is_approved =", new_officer["is_approved"])

    print("\n--- TEST 5: Unapproved Official Attempting Login ---")
    unapproved_login = client.post("/api/auth/official-login", json={
        "official_id": "OFF-002",
        "password": "OfficerPassword123"
    })
    print("Unapproved Official Login Status Code:", unapproved_login.status_code)
    print("Error response detail:", unapproved_login.json().get("detail"))
    assert unapproved_login.status_code == 403
    assert "pending verification" in unapproved_login.json().get("detail", "")

    print("\n--- TEST 6: Admin Login & Official Approval ---")
    admin_login = client.post("/api/auth/official-login", json={
        "official_id": "ADM-001",
        "password": "admin123"
    })
    print("Admin Login Status Code:", admin_login.status_code)
    assert admin_login.status_code == 200, admin_login.text
    admin_token = admin_login.json()["access_token"]

    # Admin approves Officer Vikas
    approve_resp = client.post(
        f"/api/admin/official-requests/{new_officer['id']}/approve",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    print("Approve Official Status Code:", approve_resp.status_code)
    assert approve_resp.status_code == 200, approve_resp.text

    print("\n--- TEST 7: Approved Official Login & Dashboard Access ---")
    approved_login = client.post("/api/auth/official-login", json={
        "official_id": "OFF-002",
        "password": "OfficerPassword123"
    })
    print("Approved Official Login Status Code:", approved_login.status_code)
    assert approved_login.status_code == 200, approved_login.text
    officer_token = approved_login.json()["access_token"]

    # Officer accesses Officer Dashboard
    dash_resp = client.get("/api/officer/dashboard", headers={"Authorization": f"Bearer {officer_token}"})
    print("Officer Dashboard Access Status Code:", dash_resp.status_code)
    assert dash_resp.status_code == 200, dash_resp.text

    print("\n--- TEST 8: Officer Attempting Admin Endpoint (RBAC Mismatch) ---")
    bad_admin_req = client.get("/api/admin/dashboard", headers={"Authorization": f"Bearer {officer_token}"})
    print("Officer attempting Admin endpoint Status Code:", bad_admin_req.status_code)
    print("Error detail:", bad_admin_req.json().get("detail"))
    assert bad_admin_req.status_code == 403

    print("\n==========================================")
    print("ALL 8 BACKEND RBAC TESTS PASSED SUCCESSFULLY!")
    print("==========================================")

if __name__ == "__main__":
    test_rbac_suite()

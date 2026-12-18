import datetime
import random
from app.database.session import SessionLocal, engine, Base
from app.models.models import User, UserRole, Case, CaseEvent, Assessment, AssessmentIndicator, Referral, Appointment, Notification, Consent, AuditLog, ApprovedOfficial
from app.auth.security import get_password_hash

from sqlalchemy import text

def run_migrations():
    try:
        with engine.connect() as conn:
            result = conn.execute(text("PRAGMA table_info(users)")).fetchall()
            column_names = [row[1] for row in result]
            
            if "account_type" not in column_names:
                conn.execute(text("ALTER TABLE users ADD COLUMN account_type VARCHAR(50) DEFAULT 'PUBLIC'"))
            if "official_id" not in column_names:
                conn.execute(text("ALTER TABLE users ADD COLUMN official_id VARCHAR(100)"))
            if "department" not in column_names:
                conn.execute(text("ALTER TABLE users ADD COLUMN department VARCHAR(255)"))
            if "is_approved" not in column_names:
                conn.execute(text("ALTER TABLE users ADD COLUMN is_approved BOOLEAN DEFAULT 1"))
            conn.commit()
    except Exception as e:
        print("Migration note:", e)

def seed_database():
    Base.metadata.create_all(bind=engine)
    run_migrations()
    db = SessionLocal()

    # Seed Pre-approved Officials if not present
    if db.query(ApprovedOfficial).count() == 0:
        approved_officials = [
            ApprovedOfficial(official_id="OFF-001", department="NHAA Police HQ", allowed_role="OFFICER", is_used=True),
            ApprovedOfficial(official_id="OFF-002", department="Delhi Protection Unit", allowed_role="OFFICER", is_used=False),
            ApprovedOfficial(official_id="COU-001", department="National Trauma Clinic", allowed_role="COUNSELLOR", is_used=True),
            ApprovedOfficial(official_id="ADM-001", department="Ministry of Home Affairs", allowed_role="ADMIN", is_used=True),
        ]
        db.add_all(approved_officials)
        db.commit()

    # Check if users already seeded
    if db.query(User).count() > 0:
        # Ensure default official accounts have official_id and is_approved set
        off = db.query(User).filter(User.email == "officer@nhaa.gov.in").first()
        if off:
            off.official_id = "OFF-001"
            off.account_type = "OFFICIAL"
            off.is_approved = True

        cou = db.query(User).filter(User.email == "counsellor@nhaa.gov.in").first()
        if cou:
            cou.official_id = "COU-001"
            cou.account_type = "OFFICIAL"
            cou.is_approved = True

        adm = db.query(User).filter(User.email == "admin@nhaa.gov.in").first()
        if adm:
            adm.official_id = "ADM-001"
            adm.account_type = "OFFICIAL"
            adm.is_approved = True

        db.commit()
        print("Database users updated.")
        db.close()
        return

    print("Seeding demo database with users and fictional cases...")

    # Seed Users
    public_user = User(
        full_name="Priya Sharma",
        date_of_birth="1998-06-14",
        address="Sector 14, Dwarka, New Delhi, Delhi",
        contact_number="+91 9876543210",
        email="public@example.com",
        password_hash=get_password_hash("public123"),
        gender="Female",
        occupation="Software Developer",
        role=UserRole.PUBLIC.value,
        account_type="PUBLIC",
        is_approved=True,
        is_active=True,
        preferred_language="en"
    )

    officer_user = User(
        full_name="Inspector Rajesh Kumar",
        date_of_birth="1982-03-22",
        address="Police HQ, ITO, New Delhi",
        contact_number="+91 9811223344",
        email="officer@nhaa.gov.in",
        password_hash=get_password_hash("officer123"),
        gender="Male",
        occupation="Senior Protection Officer",
        role=UserRole.OFFICER.value,
        account_type="OFFICIAL",
        official_id="OFF-001",
        department="NHAA Police HQ",
        is_approved=True,
        is_active=True,
        preferred_language="en"
    )

    counsellor_user = User(
        full_name="Dr. Anita Roy",
        date_of_birth="1986-11-05",
        address="National Trauma Care Clinic, CP, New Delhi",
        contact_number="+91 9899887766",
        email="counsellor@nhaa.gov.in",
        password_hash=get_password_hash("counsellor123"),
        gender="Female",
        occupation="Clinical Psychologist",
        role=UserRole.COUNSELLOR.value,
        account_type="OFFICIAL",
        official_id="COU-001",
        department="National Trauma Clinic",
        is_approved=True,
        is_active=True,
        preferred_language="en"
    )

    admin_user = User(
        full_name="System Admin (NHAA Portal)",
        date_of_birth="1980-01-01",
        address="Ministry of Home Affairs, North Block, New Delhi",
        contact_number="+91 9000000000",
        email="admin@nhaa.gov.in",
        password_hash=get_password_hash("admin123"),
        gender="Other",
        occupation="System Administrator",
        role=UserRole.ADMIN.value,
        account_type="OFFICIAL",
        official_id="ADM-001",
        department="Ministry of Home Affairs",
        is_approved=True,
        is_active=True,
        preferred_language="en"
    )

    db.add_all([public_user, officer_user, counsellor_user, admin_user])
    db.commit()
    db.refresh(public_user)
    db.refresh(officer_user)
    db.refresh(counsellor_user)
    db.refresh(admin_user)

    # Seed additional fictional public users for broad case distribution
    fictional_users = []
    for i in range(1, 15):
        u = User(
            full_name=f"Complainant_{i:02d}",
            date_of_birth=f"{1990 + (i % 10)}-0{(i%9)+1}-15",
            address=f"Flat {i*10}, Block {chr(65 + i%5)}, District {i}",
            contact_number=f"+91 91000000{i:02d}",
            email=f"complainant_{i}@example.com",
            password_hash=get_password_hash("public123"),
            gender="Female" if i % 2 == 0 else "Male",
            occupation="Civil Servant" if i % 3 == 0 else "Student",
            role=UserRole.PUBLIC.value,
            preferred_language="en"
        )
        fictional_users.append(u)
    db.add_all(fictional_users)
    db.commit()

    all_public_users = [public_user] + fictional_users

    # Fictional Case Scenarios
    case_types = [
        "Domestic Distress & Safety Threat",
        "Cyber Harassment & Intimidation",
        "Workplace Exploitation & Threats",
        "Stalking & Emotional Trauma",
        "Elder Abuse & Isolation"
    ]

    statuses = [
        "Submitted",
        "Assessment Completed",
        "Case Reviewed",
        "Support Assigned",
        "Support In Progress",
        "Resolved"
    ]

    risks = ["LOW", "MODERATE", "HIGH", "CRITICAL"]

    cases_to_create = []
    
    # 1. Primary demo cases for public@example.com (Priya Sharma)
    demo_cases_data = [
        {
            "user": public_user,
            "type": "Cyber Harassment & Intimidation",
            "desc": "Receiving continuous threatening calls and abusive text messages from an unknown entity causing severe panic and mental stress.",
            "risk": "HIGH",
            "svi": 72.5,
            "status": "Support In Progress",
            "counsellor": counsellor_user,
            "officer": officer_user
        },
        {
            "user": public_user,
            "type": "Domestic Distress & Safety Threat",
            "desc": "Escalating coercion and emotional intimidation at home premises requiring legal guidance and crisis counselling.",
            "risk": "CRITICAL",
            "svi": 88.0,
            "status": "Case Reviewed",
            "counsellor": counsellor_user,
            "officer": officer_user
        },
        {
            "user": public_user,
            "type": "Stalking & Emotional Trauma",
            "desc": "Unwanted persistent following near workplace causing intense anxiety and fear of physical harm.",
            "risk": "MODERATE",
            "svi": 42.0,
            "status": "Submitted",
            "counsellor": None,
            "officer": None
        }
    ]

    for data in demo_cases_data:
        c = Case(
            case_number=f"NHAA-2026-{random.randint(1000, 9999)}",
            user_id=data["user"].id,
            case_type=data["type"],
            description=data["desc"],
            status=data["status"],
            risk_level=data["risk"],
            svi_score=data["svi"],
            assigned_counsellor_id=data["counsellor"].id if data["counsellor"] else None,
            assigned_officer_id=data["officer"].id if data["officer"] else None,
        )
        db.add(c)
        db.commit()
        db.refresh(c)

        # Assessment
        ass = Assessment(
            case_id=c.id,
            user_id=data["user"].id,
            assessment_type="VOICE",
            language="en",
            status="COMPLETED",
            svi_score=data["svi"],
            risk_level=data["risk"],
            input_text=data["desc"],
            recommendations=["Immediate 24/7 Helpline Support", "Assign Trauma Counsellor", "Legal Protection Review"]
        )
        db.add(ass)
        db.commit()
        db.refresh(ass)

        # Assessment Indicator
        ind = AssessmentIndicator(
            assessment_id=ass.id,
            indicator="Fear & Acute Distress",
            severity=data["risk"],
            confidence=0.89
        )
        db.add(ind)

        # Case Event
        ev = CaseEvent(
            case_id=c.id,
            title="Case Logged via NHAA Portal",
            description=f"AI SVI Score evaluated at {data['svi']}/100.",
            created_by_name=data["user"].full_name,
            event_type="CREATE"
        )
        db.add(ev)

        # Referrals if High/Critical
        if data["risk"] in ["HIGH", "CRITICAL"]:
            ref = Referral(
                case_id=c.id,
                created_by_id=officer_user.id,
                assigned_to_id=counsellor_user.id,
                referral_type="Counselling",
                priority="HIGH",
                status="Assigned",
                notes="Immediate psychological trauma intervention requested."
            )
            db.add(ref)

    # 2. Seed remaining cases for other fictional public users (approx 22 cases)
    for idx, user in enumerate(all_public_users[1:]):
        risk = risks[idx % 4]
        svi = {"LOW": 18.0, "MODERATE": 42.5, "HIGH": 68.0, "CRITICAL": 89.0}[risk]
        c_status = statuses[idx % len(statuses)]
        c_type = case_types[idx % len(case_types)]

        c = Case(
            case_number=f"NHAA-2026-{1000 + idx}",
            user_id=user.id,
            case_type=c_type,
            description=f"Fictional complaint record regarding {c_type.lower()} requiring systematic response.",
            status=c_status,
            risk_level=risk,
            svi_score=svi,
            assigned_counsellor_id=counsellor_user.id if idx % 2 == 0 else None,
            assigned_officer_id=officer_user.id
        )
        db.add(c)
        db.commit()
        db.refresh(c)

        ev = CaseEvent(
            case_id=c.id,
            title="Case Recorded",
            description=f"System registered case with SVI {svi}.",
            created_by_name=user.full_name,
            event_type="CREATE"
        )
        db.add(ev)

    # Sample Appointments
    app1 = Appointment(
        case_id=demo_cases_data[0]["user"].cases[0].id if demo_cases_data[0]["user"].cases else 1,
        user_id=public_user.id,
        counsellor_id=counsellor_user.id,
        scheduled_at=datetime.datetime.utcnow() + datetime.timedelta(days=1),
        status="SCHEDULED",
        notes="Tele-counselling session 1 on stress coping strategies."
    )
    db.add(app1)

    # Sample Notification
    n1 = Notification(
        user_id=public_user.id,
        title="Welcome to NHAA 14566 Portal",
        message="Your account is active. You can access confidential stress & trauma screening anytime.",
        type="SUCCESS",
        link="/public/dashboard"
    )
    db.add(n1)

    db.commit()
    db.close()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed_database()

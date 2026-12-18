import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.database.session import engine, Base
from app.routers import auth, users, cases, assessments, location, referrals, notifications, officer, counsellor, admin

load_dotenv()

from sqlalchemy import text

# Create tables in persistent database
Base.metadata.create_all(bind=engine)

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

run_migrations()

app = FastAPI(
    title="NHAA (14566) Stress & Trauma Assessment Portal API",
    description="Real-Time Stress and Trauma Assessment Module for Victims/Complainants Accessing NHAA 14566",
    version="1.0.0"
)

# Configure CORS for all origins, local dev ports, and Cloudflare Tunnels
origins_str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000")
origins = [o.strip() for o in origins_str.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_origin_regex=r".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(cases.router)
app.include_router(assessments.router)
app.include_router(location.router)
app.include_router(referrals.router)
app.include_router(notifications.router)
app.include_router(officer.router)
app.include_router(counsellor.router)
app.include_router(admin.router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "NHAA 14566 AI Stress & Trauma Assessment Module API",
        "version": "1.0.0"
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}

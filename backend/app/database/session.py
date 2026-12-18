import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

load_dotenv()

# Determine absolute path for default SQLite database file inside the backend directory
# This prevents database recreation when uvicorn or python process is started from different working directories (CWD).
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # app directory
BACKEND_DIR = os.path.dirname(BASE_DIR)  # backend directory

env_db_url = os.getenv("DATABASE_URL")

if not env_db_url:
    db_file_path = os.path.join(BACKEND_DIR, "nhaa_app.db")
    # Windows path normalization for SQLite URI
    db_file_path_clean = db_file_path.replace("\\", "/")
    DATABASE_URL = f"sqlite:///{db_file_path_clean}"
elif env_db_url.startswith("sqlite:///./") or env_db_url == "sqlite:///nhaa_app.db":
    rel_path = env_db_url.replace("sqlite:///./", "").replace("sqlite:///", "")
    db_file_path = os.path.join(BACKEND_DIR, rel_path)
    db_file_path_clean = db_file_path.replace("\\", "/")
    DATABASE_URL = f"sqlite:///{db_file_path_clean}"
else:
    DATABASE_URL = env_db_url

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    DATABASE_URL, connect_args=connect_args
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# NHAA AI Stress & Trauma Assessment Portal

A prototype web portal developed for the Smart India Hackathon (SIH) concept: an AI-assisted Stress and Trauma Assessment Module for people seeking support through the NHAA 14566 portal.

The application combines a React-based interface with a FastAPI backend. It includes public-facing assessment and support flows, authentication, and role-oriented workspaces for counsellors, officers, and administrators.

> **Important:** This repository contains a prototype/demo implementation. Assessment outputs are supportive indicators only, not a medical or psychological diagnosis, and must not replace professional assessment or emergency services. Review and validate all risk-scoring logic before any real-world use.

## Features

- Public assessment flows, including text/chat and voice assessment interfaces.
- User authentication and protected routes.
- Role-oriented dashboards and workflows for public users, counsellors, officers, and administrators.
- Case management, referrals, notifications, and location-related API routes.
- Multilingual interface resources (including English, Hindi, Bengali, and other Indian languages).
- Stress/Vulnerability indicator visualizations and dashboard charts.
- FastAPI backend with SQLAlchemy and SQLite support.

Feature availability and behavior depend on backend configuration and the current prototype implementation.

## Tech Stack

### Frontend
- React 19
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Recharts
- Framer Motion
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- JWT-based authentication utilities

## Project Structure

```text
NHAA-AI-Stress-Assessment/
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   ├── auth/
│   │   ├── database/
│   │   ├── models/
│   │   ├── routers/
│   │   └── schemas/
│   ├── requirements.txt
│   └── .env.example
├── src/
│   ├── components/
│   ├── context/
│   ├── i18n/
│   ├── pages/
│   ├── services/
│   └── types/
├── package.json
├── vite.config.ts
└── README.md
```

## Prerequisites

- Node.js (LTS recommended) and npm
- Python 3.10 or newer
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/NHAA-AI-Stress-Assessment.git
cd NHAA-AI-Stress-Assessment
```

### 2. Start the frontend

```bash
npm install
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`.

### 3. Configure and start the backend

Open a second terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.venv\Scripts\Activate.ps1
```

**Windows Command Prompt**
```bat
.venv\Scripts\activate.bat
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install backend dependencies and create your local environment file:

```bash
pip install -r requirements.txt
copy .env.example .env
```

For macOS/Linux, use `cp .env.example .env` instead of `copy`.

Edit `backend/.env` and set a strong, unique `JWT_SECRET`. Keep `.env` private; it is excluded from Git.

Run the API:

```bash
uvicorn app.main:app --reload
```

The API is normally available at `http://127.0.0.1:8000`. Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

## Environment Variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLAlchemy database connection URL |
| `JWT_SECRET` | Secret used for signing authentication tokens |
| `JWT_EXPIRE_MINUTES` | Token expiry duration in minutes |
| `CORS_ORIGINS` | Allowed frontend origins |
| `AI_API_KEY` | Optional AI service key, if configured |
| `SPEECH_API_KEY` | Optional speech service key, if configured |

Never commit real API keys, passwords, signing secrets, personal data, or production database files.

## Build

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Security & Privacy Notes

- Do not upload `.env` files, credentials, private keys, user recordings, personal information, or populated local databases.
- Configure CORS and authentication securely before deployment. Review the backend configuration rather than using development defaults in production.
- Use synthetic/demo data in public demonstrations.
- Conduct security, privacy, accessibility, and domain-expert reviews before handling real users' sensitive information.

## Disclaimer

This project is an educational hackathon prototype. It is not a certified clinical tool, does not provide a diagnosis, and should not be used as the sole basis for legal, medical, emergency, or safeguarding decisions.

## Acknowledgement

Developed as a Smart India Hackathon project concept for an AI-assisted Stress and Trauma Assessment Module for the NHAA portal.

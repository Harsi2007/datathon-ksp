# 🚔 KavachAI — Karnataka Secure Police Intelligence Hub

KavachAI is a lean, focused intelligence sharing and crime forecasting platform designed to solve critical operational gaps in Karnataka's policing infrastructure.

## 🛠 Tech Stack
- **Frontend:** Next.js (Tailwind CSS v4, Lucide Icons, interactive SVG map overlay, D3-style physics network syndicate graph)
- **Backend:** FastAPI (Python 3.10)
- **Database:** SQLite with SQLAlchemy (zero-config, high-performance local demo)
- **Vector Search:** Pure-Python semantic and synonym similarity scoring matrix (0ms delay offline fallback, seamlessly integrates with Google Gemini API embeddings when configured)
- **Speech transcription:** Bilingual (Kannada/English) transcription simulation with AI entity highlighting (person names checked against criminal database, locations mapped, burner phone CDRs/vehicle numbers flagged)
- **PDF Generation:** Secure watermarked PDF reports generated with `reportlab`.

---

## 🚀 Quick Start Guide

### 1. Start Backend Server
Navigate to the `backend/` directory:
```bash
cd backend
# The Python 3.10 virtual environment has already been created for you.
# To start the FastAPI server:
.venv\Scripts\python -m app.main
```
The backend server will run at: http://127.0.0.1:8000

### 2. Start Frontend Next.js Client
Navigate to the `frontend/` directory:
```bash
cd frontend
# Run the Next.js development server:
npm run dev
```
The user interface will be accessible at: http://127.0.0.1:3000

---

## 🔒 Demo Access Roles & Credentials
Use the quick-select buttons on the login page or enter these credentials manually:

| Username | Password | Role | Access Level & Scope |
|---|---|---|---|
| **constable** | `constable123` | Constable | Search FIRs (masked victim info), view hotspot heatmap (masked risk factors), voice transcription |
| **inspector** | `inspector123` | Inspector | All above + View criminal syndicate networks, access unmasked prediction details, export PDF reports |
| **dgp** | `dgp123` | SP / DGP | All above + View secure system audit log ledger, cross-district administration |

---

## 🧪 Running Security Verification Tests
We have created a test suite to verify security masking, access control, and endpoint health:
```bash
cd backend
.venv\Scripts\python tests\test_backend.py
```
This will run automated requests and assert that role restrictions are strictly enforced.

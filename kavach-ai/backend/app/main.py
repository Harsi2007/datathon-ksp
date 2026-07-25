from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from .database import init_db
from .routers import auth, crimematch, predictive, interrogation, network, audit

app = FastAPI(
    title="KavachAI API",
    description="Backend services for KavachAI — Lean & Focused Policing Solution for Karnataka",
    version="1.0.0"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development, allow all. In production, lock down.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(crimematch.router)
app.include_router(predictive.router)
app.include_router(interrogation.router)
app.include_router(network.router)
app.include_router(audit.router)

@app.on_event("startup")
def on_startup():
    print("Initializing KavachAI Database...")
    init_db()
    print("KavachAI Services Started.")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "KavachAI",
        "region": "Karnataka, India",
        "modules": ["CrimeMatch", "Predictive Hotspots", "Interrogation Assistant", "Network Tracker"]
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)

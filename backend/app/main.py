"""
BijliCheck — AI Electricity Bill Investigation Agent
FastAPI Application Entry Point
"""

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.routes import router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)

app = FastAPI(
    title="BijliCheck — AI Electricity Bill Investigation Agent",
    description="Intelligent multi-agent investigation system for Pakistani electricity bills (K-Electric, LESCO, IESCO).",
    version="1.0.0"
)

# CORS Middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permits local Vite frontend & Cloud Run origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routes both at root and with /api prefix for flexibility
app.include_router(router, prefix="")
app.include_router(router, prefix="/api")


@app.get("/")
def read_root():
    return {
        "project": "BijliCheck",
        "description": "AI-Powered Electricity Bill Investigation Agent for Pakistan",
        "documentation": "/docs",
        "status": "online"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)

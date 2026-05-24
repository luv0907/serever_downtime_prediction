"""
VMGuard FastAPI application entry point.
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models.model_loader import load_all_artifacts
from app.routes.prediction import router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ──────────────────────────────────────────────────────────
    logger.info("VMGuard API starting up …")
    load_all_artifacts()
    logger.info("✅ All ML artifacts loaded successfully.")
    yield
    # ── Shutdown ─────────────────────────────────────────────────────────
    logger.info("VMGuard API shutting down.")


app = FastAPI(
    title="VMGuard API",
    description="VM Cloud Server Downtime Prediction System",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://serever-downtime-prediction-tgad.vercel.app",
        "https://serever-downtime-prediction.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(router)


@app.get("/", tags=["Root"])
async def root():
    return {"status": "VMGuard API running", "version": "1.0.0"}


# ── Dev runner ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

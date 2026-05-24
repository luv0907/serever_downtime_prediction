"""
Model loader — loads all ML artifacts at startup and caches them as singletons.
"""

import pickle
import json
import os
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

# ── Singleton cache ──────────────────────────────────────────────────────────
_model = None
_scaler = None
_encoders = None
_features = None

# ── Resolve paths relative to backend/ root ─────────────────────────────────
_BASE = Path(__file__).resolve().parents[2]  # backend/app/models → backend/app → backend


def _load_pickle(rel_path: str):
    path = _BASE / rel_path
    if not path.exists():
        raise FileNotFoundError(
            f"Artifact not found: {path}\n"
            "Run `python training/train_model.py` first to generate model files."
        )
    with open(path, "rb") as f:
        return pickle.load(f)


def load_all_artifacts():
    """Load model, scaler, encoders, and feature list. Called once at startup."""
    global _model, _scaler, _encoders, _features

    from dotenv import load_dotenv
    load_dotenv(_BASE / ".env")

    model_path = os.getenv("MODEL_PATH", "saved_models/random_forest.pkl")
    scaler_path = os.getenv("SCALER_PATH", "saved_models/scaler.pkl")
    encoders_path = os.getenv("LABEL_ENCODERS_PATH", "saved_models/label_encoders.pkl")
    features_path = os.getenv("FEATURES_PATH", "saved_models/features.json")

    logger.info("Loading Random Forest model …")
    _model = _load_pickle(model_path)

    logger.info("Loading StandardScaler …")
    _scaler = _load_pickle(scaler_path)

    logger.info("Loading LabelEncoders …")
    _encoders = _load_pickle(encoders_path)

    features_full = _BASE / features_path
    if not features_full.exists():
        raise FileNotFoundError(f"features.json not found at {features_full}")
    with open(features_full, "r") as f:
        _features = json.load(f)

    logger.info(f"All artifacts loaded. Features: {len(_features)}")


def get_model():
    if _model is None:
        raise RuntimeError("Model not loaded. Call load_all_artifacts() first.")
    return _model


def get_scaler():
    if _scaler is None:
        raise RuntimeError("Scaler not loaded. Call load_all_artifacts() first.")
    return _scaler


def get_encoders():
    if _encoders is None:
        raise RuntimeError("Encoders not loaded. Call load_all_artifacts() first.")
    return _encoders


def get_features():
    if _features is None:
        raise RuntimeError("Features not loaded. Call load_all_artifacts() first.")
    return _features

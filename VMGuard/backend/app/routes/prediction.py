"""
FastAPI router — all prediction endpoints under /api/v1.
"""

from fastapi import APIRouter, HTTPException
from typing import List

from app.models.schema import (
    VMInput,
    PredictionResponse,
    BatchInput,
    BatchPredictionResponse,
    ModelInfoResponse,
)
from app.services.prediction_service import predict, batch_predict
from app.utils.helper import get_timestamp

router = APIRouter(prefix="/api/v1", tags=["VMGuard Predictions"])


@router.get("/health", summary="Health check")
async def health():
    return {"status": "healthy", "service": "VMGuard API", "timestamp": get_timestamp()}


@router.post("/predict", response_model=PredictionResponse, summary="Single VM prediction")
async def predict_single(vm: VMInput):
    """
    Predict whether a single virtual machine is at risk of downtime.
    Returns prediction, confidence score, risk level, and top risk factors.
    """
    try:
        result = predict(vm)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/predict/batch",
    response_model=BatchPredictionResponse,
    summary="Batch VM prediction (max 100)",
)
async def predict_batch(batch: BatchInput):
    """
    Predict downtime risk for a batch of VMs (up to 100).
    """
    try:
        results = batch_predict(batch.vms)
        at_risk = sum(1 for r in results if r.prediction == 1)
        return BatchPredictionResponse(
            total=len(results),
            at_risk_count=at_risk,
            normal_count=len(results) - at_risk,
            predictions=results,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/model/info", response_model=ModelInfoResponse, summary="Model metadata")
async def model_info():
    """
    Returns metadata about the trained Random Forest model.
    """
    from app.models.model_loader import get_model, get_features

    model = get_model()
    features = get_features()

    importances = model.feature_importances_
    feat_imp = []
    for feat, imp in zip(features, importances):
        feat_imp.append({"feature": feat, "importance": float(imp)})
    feat_imp = sorted(feat_imp, key=lambda x: x["importance"], reverse=True)

    return ModelInfoResponse(
        model_type="Random Forest Classifier",
        accuracy=0.8873,    # from training evaluation (leakage-free)
        f1_score=0.6770,
        roc_auc=0.9402,
        n_estimators=model.n_estimators,
        max_depth=model.max_depth if model.max_depth else 20,
        features=features,
        feature_count=len(features),
        feature_importances=feat_imp,
        training_date="2026-05-24",
        version="1.0.0",
    )

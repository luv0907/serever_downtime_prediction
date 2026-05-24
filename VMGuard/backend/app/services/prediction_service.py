"""
Prediction service — orchestrates feature engineering, preprocessing, and inference.
"""

from typing import List
from app.models.schema import VMInput, PredictionResponse
from app.models.model_loader import get_model
from app.services.feature_engineering import engineer_features
from app.services.preprocess import preprocess_input, preprocess_batch
from app.utils.helper import get_timestamp

# ── Hardcoded 90th-percentile thresholds from training (approximate) ─────────
CPU_THRESH = 88.7          # cpu_usage p90
MEM_THRESH = 87.7          # memory_usage p90
NET_THRESH = 845.0         # network_traffic p90
PWR_THRESH = 350.0         # power_consumption threshold
ENERGY_LOW = 0.30          # energy_efficiency low threshold
TASK_LOAD_HIGH = 200_000   # task_load_score threshold


def _map_risk_level(confidence: float) -> str:
    if confidence < 0.30:
        return "Low"
    elif confidence < 0.50:
        return "Medium"
    elif confidence < 0.75:
        return "High"
    else:
        return "Critical"


def _get_risk_factors(data: dict) -> List[str]:
    """Return human-readable list of metrics that exceeded thresholds."""
    factors = []

    if data.get("cpu_usage", 0) >= CPU_THRESH:
        factors.append(f"High CPU usage ({data['cpu_usage']:.1f}% ≥ {CPU_THRESH}%)")

    if data.get("memory_usage", 0) >= MEM_THRESH:
        factors.append(f"High memory usage ({data['memory_usage']:.1f}% ≥ {MEM_THRESH}%)")

    if data.get("network_traffic", 0) >= NET_THRESH:
        factors.append(f"Elevated network traffic ({data['network_traffic']:.1f} MB/s)")

    if data.get("power_consumption", 0) >= PWR_THRESH:
        factors.append(f"High power consumption ({data['power_consumption']:.1f} W)")

    if data.get("energy_efficiency", 1.0) < ENERGY_LOW:
        factors.append(f"Low energy efficiency ({data['energy_efficiency']:.2f})")

    if data.get("task_status") == "waiting" and data.get("cpu_usage", 0) >= 75:
        factors.append("Task waiting under high CPU load (potential starvation)")

    cpu_mem_stress = data.get("cpu_mem_stress", 0)
    if cpu_mem_stress >= 85:
        factors.append(f"Combined CPU+Memory stress ({cpu_mem_stress:.1f}%)")

    task_load = data.get("task_load_score", 0)
    if task_load >= TASK_LOAD_HIGH:
        factors.append(f"Very high instruction throughput ({task_load:,.0f} ins/s)")

    if not factors:
        factors.append("Metrics within normal operating range")

    return factors[:5]  # return top 5


def predict(input_data: VMInput) -> PredictionResponse:
    """Run full prediction pipeline for a single VM."""
    raw = input_data.model_dump()

    # 1. Feature engineering
    enriched = engineer_features(raw)

    # 2. Preprocess
    X_scaled = preprocess_input(enriched)

    # 3. Inference
    model = get_model()
    pred = int(model.predict(X_scaled)[0])
    prob = float(model.predict_proba(X_scaled)[0][1])

    # 4. Build response
    risk_level = _map_risk_level(prob)
    risk_factors = _get_risk_factors(enriched)

    return PredictionResponse(
        prediction=pred,
        prediction_label="At Risk" if pred == 1 else "Normal",
        confidence=round(prob, 4),
        risk_level=risk_level,
        top_risk_factors=risk_factors,
        timestamp=get_timestamp(),
    )


def batch_predict(inputs: List[VMInput]) -> List[PredictionResponse]:
    """Run prediction for a list of VM inputs."""
    raw_list = [inp.model_dump() for inp in inputs]
    enriched_list = [engineer_features(r) for r in raw_list]

    X_scaled = preprocess_batch(enriched_list)

    model = get_model()
    preds = model.predict(X_scaled)
    probs = model.predict_proba(X_scaled)[:, 1]

    results = []
    for i, (raw, enriched, pred, prob) in enumerate(
        zip(raw_list, enriched_list, preds, probs)
    ):
        risk_level = _map_risk_level(float(prob))
        risk_factors = _get_risk_factors(enriched)
        results.append(
            PredictionResponse(
                prediction=int(pred),
                prediction_label="At Risk" if pred == 1 else "Normal",
                confidence=round(float(prob), 4),
                risk_level=risk_level,
                top_risk_factors=risk_factors,
                timestamp=get_timestamp(),
            )
        )
    return results

"""
Preprocessing — applies label encoders and scaler to produce the model input array.
"""

import numpy as np
from app.models.model_loader import get_scaler, get_encoders, get_features


CATEGORICAL_COLS = ["task_type", "task_priority", "task_status"]


def preprocess_input(data: dict) -> np.ndarray:
    """
    1. Label-encode categoricals using saved encoders.
    2. Build feature vector in the exact training order (FEATURES list).
    3. Apply StandardScaler.
    Returns a 2-D numpy array of shape (1, n_features).
    """
    encoders = get_encoders()
    scaler = get_scaler()
    features = get_features()

    processed = dict(data)

    # ── Label encode categoricals ─────────────────────────────────────────
    for col in CATEGORICAL_COLS:
        le = encoders.get(col)
        if le is None:
            raise ValueError(f"No label encoder found for column: {col}")
        val = processed[col]
        # Handle unseen labels gracefully
        if val not in le.classes_:
            processed[col] = le.transform([le.classes_[0]])[0]
        else:
            processed[col] = int(le.transform([val])[0])

    # ── Build ordered feature vector ──────────────────────────────────────
    vector = []
    for feat in features:
        if feat not in processed:
            raise KeyError(f"Feature '{feat}' missing from input dict.")
        vector.append(float(processed[feat]))

    arr = np.array(vector).reshape(1, -1)

    # ── Scale ─────────────────────────────────────────────────────────────
    arr_scaled = scaler.transform(arr)
    return arr_scaled


def preprocess_batch(data_list: list) -> np.ndarray:
    """
    Preprocess a list of feature dicts → scaled array (n_samples, n_features).
    """
    encoders = get_encoders()
    scaler = get_scaler()
    features = get_features()

    rows = []
    for data in data_list:
        processed = dict(data)
        for col in CATEGORICAL_COLS:
            le = encoders.get(col)
            val = processed[col]
            if val not in le.classes_:
                processed[col] = int(le.transform([le.classes_[0]])[0])
            else:
                processed[col] = int(le.transform([val])[0])
        vector = [float(processed[feat]) for feat in features]
        rows.append(vector)

    arr = np.array(rows)
    return scaler.transform(arr)

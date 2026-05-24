"""
Evaluate saved VMGuard model against test data.
Run from the `backend/` directory:
    python training/evaluate_model.py
"""

import pickle
import json
import sys
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score,
    f1_score,
    roc_auc_score,
)

BASE = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE / "saved_models"
DATA_PATH = BASE.parent / "vmCloud_data.csv"

CATEGORICAL_COLS = ["task_type", "task_priority", "task_status"]
NUMERIC_COLS = [
    "cpu_usage", "memory_usage", "network_traffic", "power_consumption",
    "num_executed_instructions", "execution_time", "energy_efficiency",
]


def load_artifacts():
    with open(MODELS_DIR / "random_forest.pkl", "rb") as f:
        model = pickle.load(f)
    with open(MODELS_DIR / "scaler.pkl", "rb") as f:
        scaler = pickle.load(f)
    with open(MODELS_DIR / "label_encoders.pkl", "rb") as f:
        encoders = pickle.load(f)
    with open(MODELS_DIR / "features.json", "r") as f:
        features = json.load(f)
    return model, scaler, encoders, features


def main():
    print("Loading artifacts …")
    model, scaler, encoders, FEATURES = load_artifacts()

    print("Loading + preprocessing data …")
    df = pd.read_csv(DATA_PATH).sample(n=100_000, random_state=99)

    df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
    df.dropna(subset=["vm_id", "timestamp"], inplace=True)

    for col in NUMERIC_COLS:
        if col in df.columns:
            df[col].fillna(df[col].median(), inplace=True)
    for col in CATEGORICAL_COLS:
        if col in df.columns:
            df[col].fillna(df[col].mode()[0], inplace=True)

    df["hour"] = df["timestamp"].dt.hour
    df["day_of_week"] = df["timestamp"].dt.dayofweek
    df["month"] = df["timestamp"].dt.month
    df["is_weekend"] = df["day_of_week"].apply(lambda x: 1 if x >= 5 else 0)
    df["cpu_mem_stress"] = (df["cpu_usage"] + df["memory_usage"]) / 2
    df["resource_pressure"] = df["cpu_usage"] * df["memory_usage"] / 10000
    df["net_power_ratio"] = df["network_traffic"] / (df["power_consumption"] + 1e-6)
    df["task_load_score"] = df["num_executed_instructions"] / (df["execution_time"] + 1e-6)

    cpu_thresh = df["cpu_usage"].quantile(0.90)
    mem_thresh = df["memory_usage"].quantile(0.90)
    df["at_risk"] = (
        (df["cpu_usage"] >= cpu_thresh)
        | (df["memory_usage"] >= mem_thresh)
        | (
            (df["cpu_usage"] >= df["cpu_usage"].quantile(0.80))
            & (df["memory_usage"] >= df["memory_usage"].quantile(0.80))
        )
        | (
            (df["task_status"] == "waiting")
            & (df["cpu_usage"] >= df["cpu_usage"].quantile(0.75))
        )
    ).astype(int)

    for col in CATEGORICAL_COLS:
        le = encoders[col]
        df[col] = df[col].apply(
            lambda v: le.transform([v])[0] if v in le.classes_ else 0
        )

    df.dropna(inplace=True)
    X = scaler.transform(df[FEATURES].values)
    y = df["at_risk"].values

    y_pred = model.predict(X)
    y_prob = model.predict_proba(X)[:, 1]

    acc = accuracy_score(y, y_pred)
    f1 = f1_score(y, y_pred, average="macro")
    auc = roc_auc_score(y, y_prob)

    print("\n" + "═"*60)
    print("VMGuard — Model Evaluation Report")
    print("═"*60)
    print(classification_report(y, y_pred, target_names=["Normal", "At Risk"]))
    print(f"Accuracy  : {acc*100:.2f}%")
    print(f"F1 (macro): {f1:.4f}")
    print(f"ROC-AUC   : {auc:.4f}")
    print("\nConfusion Matrix:")
    cm = confusion_matrix(y, y_pred)
    print(pd.DataFrame(cm, index=["True Normal", "True At Risk"],
                       columns=["Pred Normal", "Pred At Risk"]))
    print("═"*60)


if __name__ == "__main__":
    main()

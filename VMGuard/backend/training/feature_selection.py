"""
Feature importance analysis using saved Random Forest model.
Run from the `backend/` directory:
    python training/feature_selection.py
"""

import pickle
import json
import numpy as np
import pandas as pd
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE / "saved_models"


def main():
    with open(MODELS_DIR / "random_forest.pkl", "rb") as f:
        model = pickle.load(f)
    with open(MODELS_DIR / "features.json", "r") as f:
        features = json.load(f)

    importances = model.feature_importances_
    indices = np.argsort(importances)[::-1]

    print("\n" + "═"*60)
    print("VMGuard — Feature Importance Ranking")
    print("═"*60)
    print(f"{'Rank':<6} {'Feature':<30} {'Importance':>10}")
    print("─"*50)
    for rank, i in enumerate(indices, 1):
        print(f"{rank:<6} {features[i]:<30} {importances[i]:>10.4f}")

    print("═"*60)

    # Save ranked features as JSON
    ranked = [
        {"rank": r, "feature": features[i], "importance": float(importances[i])}
        for r, i in enumerate(indices, 1)
    ]
    out = MODELS_DIR / "feature_importances.json"
    with open(out, "w") as f:
        json.dump(ranked, f, indent=2)
    print(f"\nSaved ranked importances to {out}")


if __name__ == "__main__":
    main()

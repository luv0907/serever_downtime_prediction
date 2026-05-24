# 🛡️ VMGuard — VM Cloud Server Downtime Prediction System

![Python](https://img.shields.io/badge/Python-3.11+-blue?style=flat-square&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-green?style=flat-square&logo=fastapi)
![React](https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.4-F7931E?style=flat-square&logo=scikit-learn)
![Accuracy](https://img.shields.io/badge/Accuracy-88.73%25-blue?style=flat-square)

> BTech Final Year Minor Project — AI-powered VM downtime prediction using Random Forest on 2M cloud telemetry records.

---

## 🎯 Overview

VMGuard predicts whether a virtual machine (VM) in a cloud environment is **at risk of going down**, based on real-time resource metrics such as CPU usage, memory pressure, network traffic, and task characteristics. It uses a **Random Forest classifier** trained on engineered features from 2 million synthetic cloud VM records.

**Achieved Metrics:**
| Metric | Value |
|---|---|
| Accuracy | 88.73% |
| F1 Score (macro) | 0.6770 |
| ROC-AUC | 0.9402 |
| Features Used | 17 |
| Training Samples | 500,000 |

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| ML | Python, scikit-learn (Random Forest), pandas, numpy, imbalanced-learn (SMOTE) |
| Backend | FastAPI, uvicorn, pydantic |
| Frontend | React 18, Vite, Tailwind CSS, Recharts, Framer Motion |
| Notebook | Jupyter (.ipynb) — full EDA + training walkthrough |
| Storage | Local `.pkl` model files |

---

## 📁 Project Structure

```
VMGuard/
├── vmCloud_data.csv              ← 2M row dataset
├── generate_dataset.py           ← Synthetic data generator
├── README.md
│
├── backend/
│   ├── .env
│   ├── requirements.txt
│   ├── notebook/
│   │   └── vmcloud_analysis.ipynb
│   ├── app/
│   │   ├── main.py               ← FastAPI entry point
│   │   ├── routes/prediction.py  ← API endpoints
│   │   ├── services/
│   │   │   ├── preprocess.py
│   │   │   ├── prediction_service.py
│   │   │   └── feature_engineering.py
│   │   ├── models/
│   │   │   ├── model_loader.py
│   │   │   └── schema.py
│   │   └── utils/helper.py
│   ├── training/
│   │   ├── train_model.py
│   │   ├── evaluate_model.py
│   │   └── feature_selection.py
│   └── saved_models/
│       ├── random_forest.pkl
│       ├── scaler.pkl
│       ├── label_encoders.pkl
│       └── features.json
│
└── frontend/
    ├── src/
    │   ├── pages/          ← Dashboard, Analytics, History
    │   ├── components/     ← Navbar, PredictionForm, ResultCard, Charts, MetricCard
    │   └── services/api.js
    └── ...
```

---

## 🚀 Setup Instructions

### 1. Install Python dependencies
```bash
cd VMGuard/backend
pip install -r requirements.txt
```

### 2. Generate dataset (if not already present)
```bash
cd VMGuard
python generate_dataset.py
```

### 3. Train the model
```bash
cd VMGuard/backend
python training/train_model.py
```
This saves `random_forest.pkl`, `scaler.pkl`, `label_encoders.pkl`, and `features.json` to `saved_models/`.

### 4. Start the FastAPI backend
```bash
cd VMGuard/backend
uvicorn app.main:app --reload --port 8000
```

### 5. Install frontend dependencies
```bash
cd VMGuard/frontend
npm install
```

### 6. Start the React dev server
```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Root health check |
| GET | `/api/v1/health` | API health status |
| POST | `/api/v1/predict` | Single VM prediction |
| POST | `/api/v1/predict/batch` | Batch prediction (max 100) |
| GET | `/api/v1/model/info` | Model metadata & metrics |

### Example Request
```bash
curl -X POST http://localhost:8000/api/v1/predict \
  -H "Content-Type: application/json" \
  -d '{
    "cpu_usage": 87.5,
    "memory_usage": 91.2,
    "network_traffic": 450.3,
    "power_consumption": 280.5,
    "num_executed_instructions": 1500000,
    "execution_time": 12.4,
    "energy_efficiency": 0.72,
    "task_type": "compute",
    "task_priority": "high",
    "task_status": "running",
    "hour": 14,
    "day_of_week": 2,
    "month": 5,
    "is_weekend": 0
  }'
```

### Example Response
```json
{
  "prediction": 1,
  "prediction_label": "At Risk",
  "confidence": 0.7401,
  "risk_level": "High",
  "top_risk_factors": [
    "High memory usage (91.2% ≥ 87.7%)",
    "Combined CPU+Memory stress (89.3%)"
  ],
  "timestamp": "2026-05-24T08:51:14Z"
}
```

---

## 🧠 Feature Engineering

| Feature | Description |
|---|---|
| `cpu_mem_stress` | Average of CPU + memory usage |
| `resource_pressure` | CPU × Memory / 10000 |
| `net_power_ratio` | Network traffic / power consumption |
| `task_load_score` | Instructions / execution time |
| `hour`, `day_of_week`, `month`, `is_weekend` | Temporal features from timestamp |

---

## 👨‍💻 Author

**BTech Final Year Minor Project**  
Department of Computer Science & Engineering

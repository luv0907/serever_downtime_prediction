"""
Pydantic schemas for VMGuard API request/response models.
"""

from pydantic import BaseModel, Field, field_validator
from typing import Literal, List
from datetime import datetime


class VMInput(BaseModel):
    """Input schema for a single VM prediction request."""

    cpu_usage: float = Field(..., ge=0.0, le=100.0, description="CPU usage percentage (0-100)")
    memory_usage: float = Field(..., ge=0.0, le=100.0, description="Memory usage percentage (0-100)")
    network_traffic: float = Field(..., ge=0.0, description="Network traffic in MB/s")
    power_consumption: float = Field(..., ge=0.0, description="Power consumption in watts")
    num_executed_instructions: float = Field(..., ge=0.0, description="Number of executed instructions")
    execution_time: float = Field(..., ge=0.0, description="Execution time in seconds")
    energy_efficiency: float = Field(..., ge=0.0, le=1.0, description="Energy efficiency ratio (0-1)")
    task_type: Literal["io", "network", "compute"] = Field(..., description="Type of task being executed")
    task_priority: Literal["low", "medium", "high"] = Field(..., description="Priority of the task")
    task_status: Literal["waiting", "running", "completed"] = Field(..., description="Current task status")
    hour: int = Field(..., ge=0, le=23, description="Hour of day (0-23)")
    day_of_week: int = Field(..., ge=0, le=6, description="Day of week (0=Monday, 6=Sunday)")
    month: int = Field(..., ge=1, le=12, description="Month (1-12)")
    is_weekend: int = Field(..., ge=0, le=1, description="1 if weekend, 0 otherwise")

    class Config:
        json_schema_extra = {
            "example": {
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
                "is_weekend": 0,
            }
        }


class PredictionResponse(BaseModel):
    """Output schema for a single VM prediction response."""

    prediction: int = Field(..., description="Binary prediction: 0=Normal, 1=At Risk")
    prediction_label: str = Field(..., description="Human-readable prediction label")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Probability of being At Risk")
    risk_level: Literal["Low", "Medium", "High", "Critical"] = Field(
        ..., description="Risk severity level"
    )
    top_risk_factors: List[str] = Field(..., description="Top contributing risk factors")
    timestamp: str = Field(..., description="ISO format timestamp of prediction")


class BatchInput(BaseModel):
    """Input schema for batch VM prediction requests."""

    vms: List[VMInput] = Field(
        ..., min_length=1, max_length=100, description="List of VM inputs (max 100)"
    )


class BatchPredictionResponse(BaseModel):
    """Output schema for batch prediction response."""

    total: int
    at_risk_count: int
    normal_count: int
    predictions: List[PredictionResponse]


class ModelInfoResponse(BaseModel):
    """Schema for model metadata response."""

    model_type: str
    accuracy: float
    f1_score: float
    roc_auc: float
    n_estimators: int
    max_depth: int
    features: List[str]
    feature_count: int
    feature_importances: List[dict] = []
    training_date: str
    version: str

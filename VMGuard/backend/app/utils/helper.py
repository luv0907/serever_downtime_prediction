"""
Utility helpers for VMGuard.
"""

from datetime import datetime, timezone


def get_timestamp() -> str:
    """Return current UTC time as an ISO 8601 string."""
    return datetime.now(timezone.utc).isoformat()


def clamp(val: float, lo: float, hi: float) -> float:
    """Clamp val to [lo, hi] inclusive."""
    return max(lo, min(hi, val))


def format_confidence(prob: float) -> str:
    """Format a 0–1 probability as a percentage string, e.g. '87.34%'."""
    return f"{clamp(prob, 0.0, 1.0) * 100:.2f}%"

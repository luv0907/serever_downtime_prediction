"""
Feature engineering — computes derived features from raw VM input.
"""


def engineer_features(data: dict) -> dict:
    """
    Takes a raw input dict and appends derived resource-stress features.
    Returns a new dict with all 18 final features included.
    """
    enriched = dict(data)  # copy to avoid mutation

    cpu = float(data["cpu_usage"])
    mem = float(data["memory_usage"])
    net = float(data["network_traffic"])
    pwr = float(data["power_consumption"])
    ins = float(data["num_executed_instructions"])
    exe = float(data["execution_time"])

    enriched["cpu_mem_stress"] = (cpu + mem) / 2.0
    enriched["resource_pressure"] = (cpu * mem) / 10000.0
    enriched["net_power_ratio"] = net / (pwr + 1e-6)
    enriched["task_load_score"] = ins / (exe + 1e-6)

    return enriched

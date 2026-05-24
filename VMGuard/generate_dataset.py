"""
Generate synthetic vmCloud_data.csv with 2,000,000 rows.
Run from VMGuard/ directory:
    python generate_dataset.py
"""
import numpy as np
import pandas as pd
from pathlib import Path
import time

np.random.seed(42)
N = 2_000_000

print(f"Generating {N:,} rows …")
t0 = time.time()

# VM IDs
n_vms = 5000
vm_ids = [f"vm-{i:05d}" for i in np.random.randint(0, n_vms, N)]

# Timestamps — spread over 2 years
base_ts = pd.Timestamp("2023-01-01")
timestamps = pd.date_range(base_ts, periods=N, freq="1s")
np.random.shuffle(timestamps.values)  # shuffle to mix VMs

# Task categories
task_types = np.random.choice(["io", "network", "compute"], N, p=[0.35, 0.30, 0.35])
task_priorities = np.random.choice(["low", "medium", "high"], N, p=[0.30, 0.45, 0.25])
task_statuses = np.random.choice(["waiting", "running", "completed"], N, p=[0.20, 0.50, 0.30])

# CPU & memory — mostly normal, with ~15% high-stress periods
cpu_base = np.random.beta(2, 5, N) * 100          # right-skewed, mostly low
memory_base = np.random.beta(2, 4, N) * 100

# Inject stress spikes (top 15%)
stress_mask = np.random.random(N) < 0.18
cpu_base[stress_mask] = np.random.uniform(80, 100, stress_mask.sum())
memory_base[stress_mask] = np.random.uniform(78, 100, stress_mask.sum())

cpu_usage = np.clip(cpu_base + np.random.normal(0, 3, N), 0, 100).round(2)
memory_usage = np.clip(memory_base + np.random.normal(0, 2, N), 0, 100).round(2)

# Network traffic — varies by task type
network_base = {
    "io": np.random.gamma(3, 80, N),
    "network": np.random.gamma(5, 150, N),
    "compute": np.random.gamma(2, 40, N),
}
network_traffic = np.where(
    task_types == "io", network_base["io"],
    np.where(task_types == "network", network_base["network"], network_base["compute"])
).round(2)
network_traffic = np.clip(network_traffic, 0, 5000)

# Power consumption — correlated with CPU
power_consumption = (cpu_usage * 2.5 + np.random.normal(50, 20, N)).clip(10, 600).round(2)

# Instruction count
num_executed_instructions = np.random.lognormal(14, 2, N).clip(1000, 1e9).round(0)

# Execution time (seconds)
execution_time = np.random.exponential(8, N).clip(0.01, 300).round(3)

# Energy efficiency — inversely correlated with high load
energy_efficiency = (1 - cpu_usage / 150 + np.random.normal(0, 0.05, N)).clip(0, 1).round(4)

# Introduce ~2% missing values in non-anchor columns
def add_missing(arr, frac=0.02):
    arr = arr.astype(object)
    mask = np.random.random(len(arr)) < frac
    arr[mask] = np.nan
    return arr

df = pd.DataFrame({
    "vm_id": vm_ids,
    "timestamp": timestamps,
    "cpu_usage": add_missing(cpu_usage),
    "memory_usage": add_missing(memory_usage),
    "network_traffic": add_missing(network_traffic),
    "power_consumption": add_missing(power_consumption),
    "num_executed_instructions": add_missing(num_executed_instructions),
    "execution_time": add_missing(execution_time),
    "energy_efficiency": add_missing(energy_efficiency),
    "task_type": task_types,
    "task_priority": task_priorities,
    "task_status": task_statuses,
})

out = Path(__file__).parent / "vmCloud_data.csv"
df.to_csv(out, index=False)
print(f"✅ Saved {len(df):,} rows to {out} in {time.time()-t0:.1f}s")
print(df.dtypes)
print(df.head(3))

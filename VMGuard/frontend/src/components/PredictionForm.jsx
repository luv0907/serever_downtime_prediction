import { useState } from 'react'
import { motion } from 'framer-motion'
import { Cpu, Server, Zap, Send, RefreshCw, Loader2 } from 'lucide-react'
import clsx from 'clsx'

const SAMPLE_DATA = {
  cpu_usage: 87.5,
  memory_usage: 91.2,
  network_traffic: 450.3,
  power_consumption: 280.5,
  num_executed_instructions: 1500000,
  execution_time: 12.4,
  energy_efficiency: 0.72,
  task_type: 'compute',
  task_priority: 'high',
  task_status: 'running',
}

const NORMAL_SAMPLE = {
  cpu_usage: 35.0,
  memory_usage: 42.0,
  network_traffic: 120.0,
  power_consumption: 110.0,
  num_executed_instructions: 500000,
  execution_time: 5.2,
  energy_efficiency: 0.88,
  task_type: 'io',
  task_priority: 'low',
  task_status: 'completed',
}

function getTimeFields() {
  const now = new Date()
  const dow = now.getDay()
  return {
    hour: now.getHours(),
    day_of_week: dow === 0 ? 6 : dow - 1,
    month: now.getMonth() + 1,
    is_weekend: dow === 0 || dow === 6 ? 1 : 0,
  }
}

function SliderField({ label, name, value, min, max, step = 0.1, onChange, color = 'amber' }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(name, parseFloat(e.target.value))}
          className="flex-1 accent-amber h-2 cursor-pointer"
          id={`slider-${name}`}
        />
        <span className="text-sm font-bold text-navy w-14 text-right counter-number">
          {parseFloat(value).toFixed(1)}%
        </span>
      </div>
      <div className="mt-1 h-1 rounded-full bg-cream-200 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-200"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, #D4A853, ${pct > 80 ? '#C0392B' : '#D4A853'})` }}
        />
      </div>
    </div>
  )
}

export default function PredictionForm({ onResult, loading, setLoading }) {
  const [form, setForm] = useState({
    ...NORMAL_SAMPLE,
    ...getTimeFields(),
  })

  const [errors, setErrors] = useState({})

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const validate = () => {
    const e = {}
    if (form.cpu_usage < 0 || form.cpu_usage > 100) e.cpu_usage = 'Must be 0–100'
    if (form.memory_usage < 0 || form.memory_usage > 100) e.memory_usage = 'Must be 0–100'
    if (form.energy_efficiency < 0 || form.energy_efficiency > 1) e.energy_efficiency = 'Must be 0–1'
    if (form.network_traffic < 0) e.network_traffic = 'Must be ≥ 0'
    if (form.power_consumption < 0) e.power_consumption = 'Must be ≥ 0'
    if (form.num_executed_instructions < 0) e.num_executed_instructions = 'Must be ≥ 0'
    if (form.execution_time < 0) e.execution_time = 'Must be ≥ 0'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    const timeFields = getTimeFields()
    try {
      await onResult({ ...form, ...timeFields })
    } finally {
      setLoading(false)
    }
  }

  const fillSample = (risky = true) => {
    setErrors({})
    const base = risky ? SAMPLE_DATA : NORMAL_SAMPLE
    
    // Add slight random variations for demo realism
    const cpuNoise = (Math.random() * 12 - 6); // -6% to +6%
    const memNoise = (Math.random() * 10 - 5); // -5% to +5%
    const netScale = 0.85 + Math.random() * 0.3; // 85% to 115%
    const powerScale = 0.9 + Math.random() * 0.2; // 90% to 110%
    const instScale = 0.8 + Math.random() * 0.4;
    const timeScale = 0.85 + Math.random() * 0.3;
    const effNoise = (Math.random() * 0.08 - 0.04);

    const randomized = {
      cpu_usage: Math.max(1, Math.min(99, parseFloat((base.cpu_usage + cpuNoise).toFixed(1)))),
      memory_usage: Math.max(1, Math.min(99, parseFloat((base.memory_usage + memNoise).toFixed(1)))),
      network_traffic: Math.max(10, parseFloat((base.network_traffic * netScale).toFixed(1))),
      power_consumption: Math.max(10, parseFloat((base.power_consumption * powerScale).toFixed(1))),
      num_executed_instructions: Math.round(base.num_executed_instructions * instScale),
      execution_time: Math.max(0.5, parseFloat((base.execution_time * timeScale).toFixed(1))),
      energy_efficiency: Math.max(0.01, Math.min(0.99, parseFloat((base.energy_efficiency + effNoise).toFixed(2)))),
      task_type: base.task_type,
      task_priority: base.task_priority,
      task_status: base.task_status,
    }

    setForm({ ...randomized, ...getTimeFields() })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="card p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 gradient-navy rounded-xl flex items-center justify-center">
            <Server className="w-5 h-5 text-amber" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-navy">VM Metrics Input</h2>
            <p className="text-xs text-gray-500">Enter real-time resource values</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fillSample(false)}
            className="text-xs px-3 py-1.5 rounded-lg border border-success text-success hover:bg-green-50 transition-colors font-medium"
            id="fill-normal-btn"
          >
            Normal VM
          </button>
          <button
            type="button"
            onClick={() => fillSample(true)}
            className="text-xs px-3 py-1.5 rounded-lg border border-danger text-danger hover:bg-red-50 transition-colors font-medium"
            id="fill-atrisk-btn"
          >
            At-Risk VM
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} id="prediction-form">
        {/* Resource Sliders */}
        <div className="mb-5">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5" /> Resource Usage
          </h3>
          <div className="space-y-4">
            <SliderField label="CPU Usage" name="cpu_usage" value={form.cpu_usage} min={0} max={100} onChange={handleChange} />
            {errors.cpu_usage && <p className="text-xs text-danger">{errors.cpu_usage}</p>}
            <SliderField label="Memory Usage" name="memory_usage" value={form.memory_usage} min={0} max={100} onChange={handleChange} />
            {errors.memory_usage && <p className="text-xs text-danger">{errors.memory_usage}</p>}
          </div>
        </div>

        {/* Numeric fields */}
        <div className="mb-5">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Zap className="w-3.5 h-3.5" /> Performance Metrics
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: 'network_traffic', label: 'Network Traffic (MB/s)', min: 0, step: 0.1 },
              { name: 'power_consumption', label: 'Power (W)', min: 0, step: 0.1 },
              { name: 'num_executed_instructions', label: 'Instructions Executed', min: 0, step: 1000 },
              { name: 'execution_time', label: 'Execution Time (s)', min: 0, step: 0.01 },
              { name: 'energy_efficiency', label: 'Energy Efficiency (0–1)', min: 0, max: 1, step: 0.01 },
            ].map(({ name, label, min = 0, max, step = 0.1 }) => (
              <div key={name}>
                <label className="label" htmlFor={`field-${name}`}>{label}</label>
                <input
                  id={`field-${name}`}
                  type="number"
                  min={min}
                  max={max}
                  step={step}
                  value={form[name]}
                  onChange={(e) => handleChange(name, parseFloat(e.target.value))}
                  className={clsx('input-field', errors[name] && 'border-danger')}
                />
                {errors[name] && <p className="text-xs text-danger mt-0.5">{errors[name]}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Categoricals */}
        <div className="mb-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Task Configuration</h3>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label" htmlFor="task-type-select">Task Type</label>
              <select id="task-type-select" className="select-field" value={form.task_type} onChange={(e) => handleChange('task_type', e.target.value)}>
                <option value="io">I/O</option>
                <option value="network">Network</option>
                <option value="compute">Compute</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="task-priority-select">Priority</label>
              <select id="task-priority-select" className="select-field" value={form.task_priority} onChange={(e) => handleChange('task_priority', e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="task-status-select">Status</label>
              <select id="task-status-select" className="select-field" value={form.task_status} onChange={(e) => handleChange('task_status', e.target.value)}>
                <option value="waiting">Waiting</option>
                <option value="running">Running</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2"
          id="predict-btn"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing VM…
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Predict Downtime Risk
            </>
          )}
        </button>
      </form>
    </motion.div>
  )
}

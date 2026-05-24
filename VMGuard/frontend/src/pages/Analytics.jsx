import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Upload, Play, Download, Loader2, Info } from 'lucide-react'
import Navbar from '../components/Navbar'
import { FeatureImportanceChart, MetricRadarChart, BatchResultsChart } from '../components/Charts'
import { getModelInfo, predictBatch, healthCheck } from '../services/api'

const DEFAULT_BATCH = JSON.stringify([
  { cpu_usage: 87.5, memory_usage: 91.2, network_traffic: 450.3, power_consumption: 280.5, num_executed_instructions: 1500000, execution_time: 12.4, energy_efficiency: 0.72, task_type: 'compute', task_priority: 'high', task_status: 'running', hour: 14, day_of_week: 2, month: 5, is_weekend: 0 },
  { cpu_usage: 35.0, memory_usage: 42.0, network_traffic: 120.0, power_consumption: 110.0, num_executed_instructions: 500000, execution_time: 5.2, energy_efficiency: 0.88, task_type: 'io', task_priority: 'low', task_status: 'completed', hour: 9, day_of_week: 1, month: 5, is_weekend: 0 },
  { cpu_usage: 95.0, memory_usage: 97.0, network_traffic: 850.0, power_consumption: 380.0, num_executed_instructions: 3000000, execution_time: 18.0, energy_efficiency: 0.45, task_type: 'compute', task_priority: 'high', task_status: 'waiting', hour: 3, day_of_week: 6, month: 5, is_weekend: 1 },
], null, 2)

function StatBadge({ label, value, color }) {
  const colors = {
    navy: 'bg-navy/10 text-navy',
    success: 'bg-green-50 text-success',
    danger: 'bg-red-50 text-danger',
    amber: 'bg-amber/20 text-amber-dark',
  }
  return (
    <div className={`px-4 py-3 rounded-xl ${colors[color]} text-center`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs font-medium mt-0.5 opacity-80">{label}</p>
    </div>
  )
}

export default function Analytics({ history = [] }) {
  const [modelInfo, setModelInfo] = useState(null)
  const [apiStatus, setApiStatus] = useState('connecting')
  const [batchJson, setBatchJson] = useState(DEFAULT_BATCH)
  const [batchResult, setBatchResult] = useState(null)
  const [batchLoading, setBatchLoading] = useState(false)
  const [lastRadarResult, setLastRadarResult] = useState(() => (history.length > 0 ? history[0] : null))

  // Update radar result if history changes and no batch run has overridden it yet
  useEffect(() => {
    if (history.length > 0 && !batchResult) {
      setLastRadarResult(history[0])
    }
  }, [history, batchResult])

  useEffect(() => {
    healthCheck().then(() => setApiStatus('online')).catch(() => setApiStatus('offline'))
    getModelInfo().then((res) => setModelInfo(res.data)).catch(() => {})
  }, [])

  const handleBatchRun = async () => {
    setBatchLoading(true)
    try {
      const parsed = JSON.parse(batchJson)
      if (!Array.isArray(parsed)) throw new Error('Input must be a JSON array of VM objects')
      if (parsed.length > 100) throw new Error('Maximum 100 VMs per batch')
      const res = await predictBatch(parsed)
      setBatchResult(res.data)
      // Use first result for radar
      if (res.data.predictions.length > 0) {
        setLastRadarResult({ ...res.data.predictions[0], ...parsed[0] })
      }
      toast.success(`Batch complete: ${res.data.at_risk_count} at-risk VMs found`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBatchLoading(false)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const text = ev.target.result
        // Try JSON first, then CSV
        JSON.parse(text)
        setBatchJson(text)
        toast.success('JSON file loaded')
      } catch {
        toast.error('Please upload a valid JSON file (array of VM objects)')
      }
    }
    reader.readAsText(file)
  }

  const downloadResults = () => {
    if (!batchResult) return
    const rows = [
      ['#', 'Prediction', 'Risk Level', 'Confidence', 'Timestamp'],
      ...batchResult.predictions.map((p, i) => [i + 1, p.prediction_label, p.risk_level, (p.confidence * 100).toFixed(2) + '%', p.timestamp]),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'vmguard_batch_results.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page-container">
      <Navbar apiStatus={apiStatus} />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="section-title text-2xl">Analytics & Model Insights</h1>
          <p className="text-gray-500 text-sm">Feature importance, model performance, and batch predictions</p>
        </motion.div>

        {/* Model Info Banner */}
        {modelInfo && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5 mb-6 border-l-4 border-l-amber">
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-amber" />
              <h2 className="text-sm font-bold text-navy uppercase tracking-wide">Model Information</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <StatBadge label="Model Type" value="RF" color="navy" />
              <StatBadge label="Accuracy" value={`${(modelInfo.accuracy * 100).toFixed(1)}%`} color="success" />
              <StatBadge label="F1 Score" value={`${(modelInfo.f1_score * 100).toFixed(1)}%`} color="amber" />
              <StatBadge label="ROC-AUC" value={`${(modelInfo.roc_auc * 100).toFixed(1)}%`} color="amber" />
              <StatBadge label="Estimators" value={modelInfo.n_estimators} color="navy" />
              <StatBadge label="Max Depth" value={modelInfo.max_depth} color="navy" />
              <StatBadge label="Features" value={modelInfo.feature_count} color="success" />
            </div>
          </motion.div>
        )}

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <FeatureImportanceChart features={modelInfo?.feature_importances || []} />
          <MetricRadarChart result={lastRadarResult} />
        </div>

        {/* Batch Prediction */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-navy">Batch VM Prediction</h2>
              <p className="text-xs text-gray-500 mt-0.5">Paste a JSON array of up to 100 VMs or upload a JSON file</p>
            </div>
            <div className="flex gap-2">
              <label className="btn-outline text-xs px-4 py-2 cursor-pointer flex items-center gap-2" id="upload-json-btn">
                <Upload className="w-3.5 h-3.5" />
                Upload JSON
                <input type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
              </label>
              <button onClick={handleBatchRun} disabled={batchLoading} className="btn-amber text-sm px-4 py-2 flex items-center gap-2" id="run-batch-btn">
                {batchLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                Run Batch
              </button>
            </div>
          </div>

          <textarea
            id="batch-json-input"
            value={batchJson}
            onChange={(e) => setBatchJson(e.target.value)}
            rows={8}
            className="w-full font-mono text-xs bg-cream-50 border border-cream-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-amber resize-none"
            placeholder="Paste JSON array of VM objects here…"
          />
        </motion.div>

        {/* Batch Results */}
        {batchResult && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <BatchResultsChart batchResult={batchResult} />
              <div className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-navy">Batch Summary</h3>
                  <button onClick={downloadResults} className="btn-outline text-xs px-3 py-1.5 flex items-center gap-1.5" id="download-results-btn">
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <StatBadge label="Total VMs" value={batchResult.total} color="navy" />
                  <StatBadge label="At Risk" value={batchResult.at_risk_count} color="danger" />
                  <StatBadge label="Normal" value={batchResult.normal_count} color="success" />
                </div>
                <div className="overflow-auto max-h-48">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-cream-200">
                        {['#', 'Status', 'Risk', 'Confidence'].map((h) => (
                          <th key={h} className="text-left py-2 px-2 text-gray-500 font-semibold uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {batchResult.predictions.map((p, i) => (
                        <tr key={i} className="border-b border-cream-100 hover:bg-cream-50">
                          <td className="py-1.5 px-2 text-gray-500">{i + 1}</td>
                          <td className="py-1.5 px-2">
                            <span className={p.prediction === 1 ? 'text-danger font-semibold' : 'text-success font-semibold'}>
                              {p.prediction_label}
                            </span>
                          </td>
                          <td className="py-1.5 px-2">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                              p.risk_level === 'Low' ? 'bg-green-100 text-success' :
                              p.risk_level === 'Medium' ? 'bg-amber-100 text-amber-dark' :
                              p.risk_level === 'High' ? 'bg-orange-100 text-warning' :
                              'bg-red-100 text-danger'
                            }`}>
                              {p.risk_level}
                            </span>
                          </td>
                          <td className="py-1.5 px-2 text-navy font-medium counter-number">
                            {(p.confidence * 100).toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  )
}

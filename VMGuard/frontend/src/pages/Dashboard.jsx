import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Activity, ShieldAlert, TrendingUp, Award } from 'lucide-react'
import Navbar from '../components/Navbar'
import MetricCard from '../components/MetricCard'
import PredictionForm from '../components/PredictionForm'
import ResultCard from '../components/ResultCard'
import { PredictionHistoryChart, RiskDistributionChart } from '../components/Charts'
import { predictSingle, getModelInfo, healthCheck } from '../services/api'

export default function Dashboard({ history = [], setHistory }) {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [modelInfo, setModelInfo] = useState(null)
  const [apiStatus, setApiStatus] = useState('connecting')
  const [lastInput, setLastInput] = useState(null)

  // Check API health on mount
  useEffect(() => {
    const checkHealth = async () => {
      try {
        await healthCheck()
        setApiStatus('online')
      } catch {
        setApiStatus('offline')
      }
    }
    checkHealth()

    // Fetch model info
    getModelInfo()
      .then((res) => setModelInfo(res.data))
      .catch(() => {})
  }, [])

  const handlePredict = async (formData) => {
    try {
      const res = await predictSingle(formData)
      const prediction = res.data
      setResult(prediction)
      setLastInput(formData)

      // Add to history (keep last 50)
      setHistory((prev) => [
        { ...prediction, ...formData },
        ...prev.slice(0, 49),
      ])

      if (prediction.prediction === 1) {
        toast.error(`⚠️ ${prediction.risk_level} Risk Detected!`, { duration: 4000 })
      } else {
        toast.success('✅ VM is operating normally', { duration: 3000 })
      }
    } catch (err) {
      toast.error(err.message || 'Prediction failed. Is the API running?')
      throw err
    }
  }

  const atRiskCount = history.filter((h) => h.prediction === 1).length
  const avgConfidence = history.length > 0
    ? (history.reduce((s, h) => {
        const isNormal = h.prediction_label === 'Normal' || h.prediction === 0;
        const conf = isNormal ? (1 - h.confidence) : h.confidence;
        return s + conf;
      }, 0) / history.length) * 100
    : 0

  return (
    <div className="page-container">
      <Navbar apiStatus={apiStatus} />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 gradient-navy rounded-2xl p-6 text-white"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-amber/20 rounded-xl flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-amber" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">VMGuard Dashboard</h1>
              <p className="text-white/70 text-sm">Real-time VM downtime risk prediction</p>
            </div>
          </div>
          <p className="text-white/60 text-xs">
            Powered by Random Forest · {modelInfo ? `${(modelInfo.accuracy * 100).toFixed(1)}% accuracy · ${modelInfo.feature_count} features` : 'Loading model info…'}
          </p>
        </motion.div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricCard title="Total Predictions" value={history.length} icon={Activity} color="navy" />
          <MetricCard title="At Risk Count" value={atRiskCount} icon={ShieldAlert} color="danger" />
          <MetricCard title="Avg Confidence" value={avgConfidence} unit="%" icon={TrendingUp} color="amber" />
          <MetricCard
            title="Model Accuracy"
            value={modelInfo ? (modelInfo.accuracy * 100).toFixed(1) : 0}
            unit="%"
            icon={Award}
            color="success"
          />
        </div>

        {/* Main: Form + Result */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
          <div className="lg:col-span-3">
            <PredictionForm
              onResult={handlePredict}
              loading={loading}
              setLoading={setLoading}
            />
          </div>
          <div className="lg:col-span-2">
            {result ? (
              <ResultCard result={result} />
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="card h-full flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-cream-200"
              >
                <div className="w-16 h-16 gradient-navy rounded-2xl flex items-center justify-center mb-4">
                  <ShieldAlert className="w-8 h-8 text-amber/80" />
                </div>
                <h3 className="text-lg font-bold text-navy mb-2">No Prediction Yet</h3>
                <p className="text-gray-400 text-sm">
                  Fill in the VM metrics on the left and click <strong>Predict</strong> to see the risk assessment.
                </p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PredictionHistoryChart history={history} />
          <RiskDistributionChart history={history} />
        </div>
      </main>
    </div>
  )
}

import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, ShieldAlert, TrendingUp } from 'lucide-react'
import clsx from 'clsx'

const RISK_COLORS = {
  Low: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-success', badge: 'badge-low', stroke: '#2E7D52' },
  Medium: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-dark', badge: 'badge-medium', stroke: '#D4A853' },
  High: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-warning', badge: 'badge-high', stroke: '#E67E22' },
  Critical: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-danger', badge: 'badge-critical', stroke: '#C0392B' },
}

function ConfidenceGauge({ confidence, prediction, riskLevel }) {
  const isAtRisk = prediction === 1
  const displayConfidence = isAtRisk ? confidence : (1 - confidence)
  const R = 54
  const circumference = 2 * Math.PI * R
  const pct = displayConfidence * 100
  const offset = circumference * (1 - displayConfidence)
  const colors = RISK_COLORS[riskLevel] || RISK_COLORS.Low

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          {/* Background track */}
          <circle cx="60" cy="60" r={R} fill="none" stroke="#E8E0D5" strokeWidth="10" />
          {/* Animated fill */}
          <motion.circle
            cx="60" cy="60" r={R}
            fill="none"
            stroke={colors.stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
            className="gauge-fill"
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-3xl font-bold text-navy counter-number"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            {pct.toFixed(0)}%
          </motion.span>
          <span className="text-xs text-gray-500 font-medium">
            {isAtRisk ? 'Risk' : 'Normal'}
          </span>
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-1">Confidence Score</p>
    </div>
  )
}

export default function ResultCard({ result }) {
  if (!result) return null

  const colors = RISK_COLORS[result.risk_level] || RISK_COLORS.Low
  const isAtRisk = result.prediction === 1
  const displayConfidence = isAtRisk ? result.confidence : (1 - result.confidence)

  return (
    <motion.div
      key={result.timestamp}
      initial={{ opacity: 0, x: 40, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
      className={clsx(
        'card p-6 border-2',
        colors.border,
        isAtRisk && result.risk_level === 'Critical' && 'pulse-ring'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          {isAtRisk ? (
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-danger" />
            </div>
          ) : (
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-success" />
            </div>
          )}
          <div>
            <h2 className="text-lg font-bold text-navy">Prediction Result</h2>
            <p className="text-xs text-gray-500">
              {new Date(result.timestamp).toLocaleTimeString()}
            </p>
          </div>
        </div>
        {/* Risk level badge */}
        <span className={result.risk_level === 'Low' ? 'badge-low' :
                         result.risk_level === 'Medium' ? 'badge-medium' :
                         result.risk_level === 'High' ? 'badge-high' : 'badge-critical'}>
          {result.risk_level} Risk
        </span>
      </div>

      {/* Gauge + Label */}
      <div className="flex items-center gap-6 mb-5">
        <ConfidenceGauge confidence={result.confidence} prediction={result.prediction} riskLevel={result.risk_level} />
        <div className="flex-1">
          <div className="mb-3">
            <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-semibold">Prediction</p>
            <span className={isAtRisk ? 'badge-at-risk text-base' : 'badge-normal text-base'}>
              {result.prediction_label}
            </span>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-semibold">Confidence</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-cream-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: colors.stroke }}
                  initial={{ width: 0 }}
                  animate={{ width: `${displayConfidence * 100}%` }}
                  transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
                />
              </div>
              <span className="text-sm font-bold text-navy counter-number">
                {(displayConfidence * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Risk factors */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-amber" />
          <p className="text-xs font-bold text-navy uppercase tracking-wide">Top Risk Factors</p>
        </div>
        <ul className="space-y-2">
          {result.top_risk_factors.map((factor, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className={clsx(
                'flex items-start gap-2 text-xs p-2.5 rounded-lg',
                colors.bg
              )}
            >
              <AlertTriangle className={clsx('w-3.5 h-3.5 flex-shrink-0 mt-0.5', colors.text)} />
              <span className="text-gray-700">{factor}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  )
}

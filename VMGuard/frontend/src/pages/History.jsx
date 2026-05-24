import { useState, useEffect, useContext } from 'react'
import { motion } from 'framer-motion'
import { Search, Download, Filter, Trash2 } from 'lucide-react'
import Navbar from '../components/Navbar'
import { healthCheck } from '../services/api'

const RISK_LEVELS = ['All', 'Low', 'Medium', 'High', 'Critical']

function RiskBadge({ level }) {
  const cls = {
    Low: 'badge-low',
    Medium: 'badge-medium',
    High: 'badge-high',
    Critical: 'badge-critical',
  }
  return <span className={cls[level] || 'badge-low'}>{level}</span>
}

export default function History({ history = [], setHistory }) {
  const [search, setSearch] = useState('')
  const [filterRisk, setFilterRisk] = useState('All')
  const [apiStatus, setApiStatus] = useState('connecting')

  useEffect(() => {
    healthCheck().then(() => setApiStatus('online')).catch(() => setApiStatus('offline'))
  }, [])

  const filtered = history.filter((h) => {
    const matchRisk = filterRisk === 'All' || h.risk_level === filterRisk
    const matchSearch =
      !search ||
      h.task_type?.toLowerCase().includes(search.toLowerCase()) ||
      h.prediction_label?.toLowerCase().includes(search.toLowerCase()) ||
      h.risk_level?.toLowerCase().includes(search.toLowerCase())
    return matchRisk && matchSearch
  })

  const exportCsv = () => {
    const headers = ['#', 'Timestamp', 'CPU%', 'Memory%', 'Task Type', 'Priority', 'Status', 'Risk Level', 'Confidence', 'Prediction']
    const rows = filtered.map((h, i) => [
      i + 1,
      new Date(h.timestamp).toLocaleString(),
      h.cpu_usage?.toFixed(1),
      h.memory_usage?.toFixed(1),
      h.task_type,
      h.task_priority,
      h.task_status,
      h.risk_level,
      (h.prediction === 1 ? (h.confidence * 100) : (1 - h.confidence) * 100).toFixed(2) + '%',
      h.prediction_label,
    ])
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'vmguard_history.csv'
    a.click()
  }

  const rowBg = {
    Low: 'hover:bg-green-50/60',
    Medium: 'hover:bg-amber-50/60',
    High: 'hover:bg-orange-50/60',
    Critical: 'hover:bg-red-50/60',
  }

  return (
    <div className="page-container">
      <Navbar apiStatus={apiStatus} />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="section-title text-2xl">Prediction History</h1>
          <p className="text-gray-500 text-sm">All predictions from this session — {history.length} total</p>
        </motion.div>

        {/* Filter Bar */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card p-4 mb-6 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="history-search"
              type="text"
              placeholder="Search by task type, prediction…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-xs text-gray-500 font-medium">Risk:</span>
            {RISK_LEVELS.map((level) => (
              <button
                key={level}
                onClick={() => setFilterRisk(level)}
                id={`filter-${level.toLowerCase()}-btn`}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-150 ${
                  filterRisk === level
                    ? 'bg-navy text-white'
                    : 'bg-cream-100 text-navy hover:bg-cream-200'
                }`}
              >
                {level}
              </button>
            ))}
          </div>

          <div className="flex gap-2 ml-auto">
            {history.length > 0 && (
              <button onClick={() => setHistory([])} className="btn-outline text-xs px-3 py-1.5 flex items-center gap-1.5 text-danger border-danger hover:bg-red-50" id="clear-history-btn">
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
            <button onClick={exportCsv} disabled={filtered.length === 0} className="btn-amber text-xs px-4 py-1.5 flex items-center gap-1.5" id="export-csv-btn">
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </motion.div>

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-cream-100 rounded-2xl flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-gray-500 font-medium">
                {history.length === 0
                  ? 'No predictions yet. Go to Dashboard to start.'
                  : 'No results match your filters.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-navy text-white text-xs uppercase tracking-wide">
                    {['#', 'Timestamp', 'CPU%', 'Memory%', 'Task Type', 'Priority', 'Status', 'Risk Level', 'Confidence', 'Prediction'].map((h) => (
                      <th key={h} className="text-left py-3 px-4 font-semibold whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((h, i) => (
                    <motion.tr
                      key={`${h.timestamp}-${i}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className={`border-b border-cream-100 transition-colors cursor-default ${rowBg[h.risk_level] || 'hover:bg-cream-50'}`}
                    >
                      <td className="py-2.5 px-4 text-gray-400 text-xs">{i + 1}</td>
                      <td className="py-2.5 px-4 text-xs text-gray-600 whitespace-nowrap">
                        {new Date(h.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-navy counter-number">
                        {parseFloat(h.cpu_usage || 0).toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-4 font-medium text-navy counter-number">
                        {parseFloat(h.memory_usage || 0).toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-4 capitalize text-gray-700">{h.task_type}</td>
                      <td className="py-2.5 px-4 capitalize text-gray-700">{h.task_priority}</td>
                      <td className="py-2.5 px-4 capitalize text-gray-700">{h.task_status}</td>
                      <td className="py-2.5 px-4">
                        <RiskBadge level={h.risk_level} />
                      </td>
                      <td className="py-2.5 px-4 font-bold counter-number" style={{ color: h.prediction === 1 ? '#C0392B' : '#2E7D52' }}>
                        {(h.prediction === 1 ? h.confidence * 100 : (1 - h.confidence) * 100).toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-4">
                        <span className={h.prediction === 1 ? 'badge-at-risk' : 'badge-normal'}>
                          {h.prediction_label}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        <p className="text-xs text-gray-400 mt-3 text-center">
          Showing {filtered.length} of {history.length} predictions · Session data only (not persisted)
        </p>
      </main>
    </div>
  )
}

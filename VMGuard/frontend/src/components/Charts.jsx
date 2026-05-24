import {
  RadialBarChart, RadialBar, ResponsiveContainer, Legend, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell,
  LineChart, Line, Area, AreaChart,
  PieChart, Pie,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { motion } from 'framer-motion'

const NAVY = '#1E2D4E'
const AMBER = '#D4A853'
const SUCCESS = '#2E7D52'
const DANGER = '#C0392B'
const WARNING = '#E67E22'
const CREAM = '#FAF7F2'
const BORDER = '#E8E0D5'

const RISK_COLORS = { Low: SUCCESS, Medium: AMBER, High: WARNING, Critical: DANGER }

function ChartWrapper({ title, subtitle, children, height = 260 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card p-5"
    >
      <h3 className="text-sm font-bold text-navy mb-0.5">{title}</h3>
      {subtitle && <p className="text-xs text-gray-500 mb-4">{subtitle}</p>}
      <div style={{ height }}>{children}</div>
    </motion.div>
  )
}

// 1. Risk Gauge (Radial Bar)
export function RiskGaugeChart({ confidence = 0, riskLevel = 'Low' }) {
  const data = [{ name: 'Risk', value: Math.round(confidence * 100), fill: RISK_COLORS[riskLevel] }]
  return (
    <ChartWrapper title="Risk Confidence" subtitle="Model confidence in At Risk prediction" height={220}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={data} startAngle={90} endAngle={-270}>
          <RadialBar dataKey="value" cornerRadius={8} background={{ fill: BORDER }} />
          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-2xl font-bold" fill={NAVY} fontSize={28} fontWeight={700}>
            {Math.round(confidence * 100)}%
          </text>
        </RadialBarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  )
}

// 2. Feature Importance (Horizontal Bar)
export function FeatureImportanceChart({ features = [] }) {
  const data = features.length > 0 ? features.slice(0, 10) : [
    { feature: 'cpu_mem_stress', importance: 0.182 },
    { feature: 'resource_pressure', importance: 0.164 },
    { feature: 'cpu_usage', importance: 0.148 },
    { feature: 'memory_usage', importance: 0.121 },
    { feature: 'task_load_score', importance: 0.098 },
    { feature: 'net_power_ratio', importance: 0.072 },
    { feature: 'network_traffic', importance: 0.063 },
    { feature: 'power_consumption', importance: 0.051 },
    { feature: 'task_status', importance: 0.039 },
    { feature: 'hour', importance: 0.027 },
  ]

  return (
    <ChartWrapper title="Feature Importance" subtitle="Top 10 features by RF importance score" height={280}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 12, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={BORDER} horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: '#6B7280' }} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
          <YAxis type="category" dataKey="feature" tick={{ fontSize: 11, fill: NAVY }} width={130} />
          <Tooltip
            formatter={(val) => [`${(val * 100).toFixed(2)}%`, 'Importance']}
            contentStyle={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }}
          />
          <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={i === 0 ? AMBER : i < 3 ? `${AMBER}CC` : `${NAVY}55`} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  )
}

// 3. Prediction History (Area Line Chart)
export function PredictionHistoryChart({ history = [] }) {
  const data = history.slice(-20).map((h, i) => {
    const isNormal = h.prediction === 0 || h.prediction_label === 'Normal';
    const displayConf = isNormal ? (1 - h.confidence) : h.confidence;
    return {
      index: i + 1,
      confidence: parseFloat((displayConf * 100).toFixed(1)),
      risk: h.prediction,
    };
  })

  return (
    <ChartWrapper title="Prediction History" subtitle="Confidence score over last 20 predictions" height={240}>
      {data.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-400 text-sm">
          No predictions yet. Submit a VM to see history.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={AMBER} stopOpacity={0.3} />
                <stop offset="95%" stopColor={AMBER} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
            <XAxis dataKey="index" tick={{ fontSize: 11, fill: '#6B7280' }} label={{ value: 'Prediction #', position: 'insideBottom', offset: -2, fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6B7280' }} tickFormatter={(v) => `${v}%`} />
            <Tooltip
              formatter={(val) => [`${val}%`, 'Confidence']}
              contentStyle={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }}
            />
            <Area type="monotone" dataKey="confidence" stroke={AMBER} strokeWidth={2} fill="url(#confGrad)" dot={{ fill: AMBER, r: 3 }} activeDot={{ r: 5, fill: NAVY }} />
            <Line type="monotone" dataKey="confidence" stroke={NAVY} strokeWidth={0} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </ChartWrapper>
  )
}

// 4. Risk Distribution Pie
export function RiskDistributionChart({ history = [] }) {
  const normal = history.filter((h) => h.prediction === 0).length
  const atRisk = history.filter((h) => h.prediction === 1).length
  const data = [
    { name: 'Normal', value: normal, color: SUCCESS },
    { name: 'At Risk', value: atRisk, color: DANGER },
  ]

  return (
    <ChartWrapper title="Session Distribution" subtitle="Normal vs At Risk predictions this session" height={240}>
      {history.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-400 text-sm">
          No data yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={4} cornerRadius={6}>
              {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
            <Tooltip
              formatter={(val, name) => [val, name]}
              contentStyle={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }}
            />
            <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </ChartWrapper>
  )
}

// 5. Metric Radar
export function MetricRadarChart({ result }) {
  if (!result) return (
    <ChartWrapper title="Resource Radar" subtitle="Multi-metric comparison for current VM" height={260}>
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">Submit a prediction to see radar</div>
    </ChartWrapper>
  )

  const data = [
    { metric: 'CPU', value: parseFloat(result.cpu_usage || 0).toFixed(1) },
    { metric: 'Memory', value: parseFloat(result.memory_usage || 0).toFixed(1) },
    { metric: 'Network', value: Math.min(parseFloat(result.network_traffic || 0) / 10, 100).toFixed(1) },
    { metric: 'Power', value: Math.min(parseFloat(result.power_consumption || 0) / 6, 100).toFixed(1) },
    { metric: 'Efficiency', value: (parseFloat(result.energy_efficiency || 0) * 100).toFixed(1) },
  ]

  return (
    <ChartWrapper title="Resource Radar" subtitle="Normalized multi-metric view (0–100 scale)" height={260}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke={BORDER} />
          <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: NAVY, fontWeight: 600 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#6B7280' }} />
          <Radar dataKey="value" stroke={AMBER} fill={AMBER} fillOpacity={0.25} strokeWidth={2} dot={{ fill: AMBER, r: 3 }} />
          <Tooltip
            formatter={(val) => [`${val}`, 'Value (normalized)']}
            contentStyle={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  )
}

// 6. Batch Results Bar Chart
export function BatchResultsChart({ batchResult }) {
  if (!batchResult) return (
    <ChartWrapper title="Batch Risk Distribution" subtitle="Risk levels across submitted VMs" height={260}>
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">Run a batch prediction to see results</div>
    </ChartWrapper>
  )

  const counts = { Low: 0, Medium: 0, High: 0, Critical: 0 }
  batchResult.predictions.forEach((p) => counts[p.risk_level]++)
  const data = Object.entries(counts).map(([level, count]) => ({ level, count, color: RISK_COLORS[level] }))

  return (
    <ChartWrapper title="Batch Risk Distribution" subtitle="Risk levels across submitted VMs" height={260}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
          <XAxis dataKey="level" tick={{ fontSize: 12, fill: NAVY, fontWeight: 600 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7280' }} />
          <Tooltip
            contentStyle={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  )
}

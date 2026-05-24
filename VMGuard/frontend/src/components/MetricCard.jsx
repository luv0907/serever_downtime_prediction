import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'

function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0)
  const startTime = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    const numericTarget = parseFloat(target) || 0
    startTime.current = null

    const animate = (timestamp) => {
      if (!startTime.current) startTime.current = timestamp
      const elapsed = timestamp - startTime.current
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(numericTarget * eased)
      if (progress < 1) rafRef.current = requestAnimationFrame(animate)
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration])

  return value
}

const borderColors = {
  navy: 'border-l-navy',
  amber: 'border-l-amber',
  success: 'border-l-success',
  danger: 'border-l-danger',
  warning: 'border-l-warning',
}

const iconBgColors = {
  navy: 'bg-navy/10 text-navy',
  amber: 'bg-amber/20 text-amber-dark',
  success: 'bg-green-50 text-success',
  danger: 'bg-red-50 text-danger',
  warning: 'bg-orange-50 text-warning',
}

export default function MetricCard({ title, value, unit = '', icon: Icon, color = 'navy', change }) {
  const numericVal = parseFloat(value) || 0
  const animated = useCountUp(numericVal)

  const displayValue = Number.isInteger(numericVal)
    ? Math.round(animated).toLocaleString()
    : animated.toFixed(2)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={clsx(
        'card card-hover border-l-4 p-5 cursor-default',
        borderColors[color] || 'border-l-navy'
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            {title}
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-navy counter-number">
              {displayValue}
            </span>
            {unit && <span className="text-sm text-gray-500 font-medium">{unit}</span>}
          </div>
          {change !== undefined && (
            <p className={clsx(
              'text-xs font-medium mt-1',
              change >= 0 ? 'text-success' : 'text-danger'
            )}>
              {change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(1)}% from last session
            </p>
          )}
        </div>
        {Icon && (
          <div className={clsx(
            'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
            iconBgColors[color] || iconBgColors.navy
          )}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </motion.div>
  )
}

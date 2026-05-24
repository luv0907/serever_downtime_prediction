import { Link, useLocation } from 'react-router-dom'
import { Shield, LayoutDashboard, BarChart3, History, Activity } from 'lucide-react'
import { motion } from 'framer-motion'
import clsx from 'clsx'

const navLinks = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/history', label: 'History', icon: History },
]

export default function Navbar({ apiStatus }) {
  const location = useLocation()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b-2 border-amber shadow-cream">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl gradient-navy flex items-center justify-center shadow-navy group-hover:scale-105 transition-transform duration-200">
            <Shield className="w-5 h-5 text-amber" />
          </div>
          <div>
            <span className="text-xl font-bold text-navy tracking-tight">VMGuard</span>
            <span className="text-xs text-gray-400 block leading-none">Downtime Prediction</span>
          </div>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {navLinks.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to
            return (
              <Link
                key={to}
                to={to}
                className={clsx(
                  'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-amber text-white shadow-sm'
                    : 'text-navy hover:bg-cream-100 hover:text-navy'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            )
          })}
        </div>

        {/* API Status */}
        <div className="flex items-center gap-2 text-xs">
          <motion.div
            animate={{ scale: apiStatus === 'online' ? [1, 1.3, 1] : 1 }}
            transition={{ repeat: Infinity, duration: 2 }}
            className={clsx(
              'w-2 h-2 rounded-full',
              apiStatus === 'online' ? 'bg-success' : apiStatus === 'offline' ? 'bg-danger' : 'bg-warning'
            )}
          />
          <span className={clsx(
            'font-medium',
            apiStatus === 'online' ? 'text-success' : apiStatus === 'offline' ? 'text-danger' : 'text-warning'
          )}>
            API {apiStatus === 'online' ? 'Online' : apiStatus === 'offline' ? 'Offline' : 'Connecting…'}
          </span>
          <Activity className="w-3.5 h-3.5 text-gray-400" />
        </div>
      </div>
    </nav>
  )
}

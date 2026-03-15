import { type ReactElement, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { TrendDirection } from '../types/dashboard'

interface KpiCardProps {
  title: string
  value: string
  status: string
  trend: TrendDirection
  color: string
}

const trendArrow: Record<TrendDirection, { icon: string; label: string }> = {
  up: { icon: '\u25B2', label: 'UP' },
  down: { icon: '\u25BC', label: 'DOWN' },
  steady: { icon: '\u25CF', label: 'STABLE' },
}

const SensorIcons: Record<string, ReactElement> = {
  temperature: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="2" x2="12" y2="14"/>
      <circle cx="12" cy="18" r="3"/>
      <path d="M9 2.5h6"/>
    </svg>
  ),
  ph: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
      <path d="M8 8v8M8 12h4a2 2 0 000-4H8"/>
      <path d="M16 8v8M16 12h2"/>
    </svg>
  ),
  turbidity: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l3 6H9l3-6z"/>
      <path d="M7 9c0 5.5 2 9 5 9s5-3.5 5-9"/>
      <path d="M9 14.5c1 1 3 1 6 0"/>
    </svg>
  ),
  light: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4"/>
      <line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  ),
  gyro: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 2v6h-6"/>
      <path d="M3 12a9 9 0 0115-6.7L21 8"/>
      <path d="M3 22v-6h6"/>
      <path d="M21 12a9 9 0 01-15 6.7L3 16"/>
    </svg>
  ),
}

/** Animated number display that counts up to the target value */
const AnimatedValue = ({ value }: { value: string }) => {
  const [displayValue, setDisplayValue] = useState(value)
  const prevRef = useRef(value)

  useEffect(() => {
    const numericMatch = value.match(/^([\d.]+)(.*)$/)
    const prevMatch = prevRef.current.match(/^([\d.]+)(.*)$/)

    if (numericMatch && prevMatch) {
      const from = parseFloat(prevMatch[1])
      const to = parseFloat(numericMatch[1])
      const suffix = numericMatch[2]
      const decimals = (numericMatch[1].split('.')[1] || '').length
      const duration = 600
      const start = performance.now()

      const animate = (now: number) => {
        const elapsed = now - start
        const progress = Math.min(elapsed / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
        const current = from + (to - from) * eased
        setDisplayValue(`${current.toFixed(decimals)}${suffix}`)
        if (progress < 1) requestAnimationFrame(animate)
      }
      requestAnimationFrame(animate)
    } else {
      setDisplayValue(value)
    }
    prevRef.current = value
  }, [value])

  return <>{displayValue}</>
}

export const KpiCard = ({ title, value, status, trend, color }: KpiCardProps) => {
  const t = trendArrow[trend]

  return (
    <motion.article
      className={`kpi-card kpi-card--${color}`}
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.48, ease: [0.22, 0.68, 0, 1.1] }}
    >
      <span className="kpi-card__glow" aria-hidden="true"></span>

      {/* Icon row */}
      <div className="kpi-card__icon">
        <span className="kpi-card__icon-badge" aria-hidden="true">
          {SensorIcons[color] ?? null}
        </span>
      </div>

      {/* Title */}
      <div className="kpi-card__topline">
        <div className="kpi-card__title">{title}</div>
      </div>

      {/* Main value - animated */}
      <div className="kpi-card__value">
        <AnimatedValue value={value} />
      </div>

      {/* Footer meta */}
      <div className="kpi-card__meta">
        <span className="kpi-card__status">{status}</span>
        <span className={`kpi-card__trend kpi-card__trend--${trend}`}>
          {t.icon} {t.label}
        </span>
      </div>
    </motion.article>
  )
}

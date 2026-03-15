import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { SectionCard } from '../components/SectionCard'
import { StatusPill } from '../components/StatusPill'
import type { DashboardPageProps } from './pageTypes'
import { latestRisk } from '../utils/analytics'

export const ForecastingPage = ({ data }: DashboardPageProps) => {
  const risk = latestRisk(data)
  let riskKind: 'safe' | 'moderate' | 'risk' = 'safe'
  if (risk.level === 'high') {
    riskKind = 'risk'
  } else if (risk.level === 'moderate') {
    riskKind = 'moderate'
  }

  const forecastData = data.gold.forecast.map((p) => ({
    time: new Date(p.timestamp).toLocaleString([], { month: 'short', day: '2-digit', hour: '2-digit' }),
    historical: p.historical,
    predicted: p.predicted,
    lower: p.lower,
    upper: p.upper,
  }))

  const projection = data.gold.waterQualityAndBleachingRisk.slice(-30).map((r) => ({
    time: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    wqi: r.waterQualityIndex,
    risk: r.riskScore,
  }))

  return (
    <div className="page-grid">
      <SectionCard eyebrow="PREDICTIVE AI" color="orange" title="Temperature Forecast" subtitle="Historical trend with predictive confidence band">
        <div className="chart-wrap-xl">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
              <XAxis dataKey="time" hide />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="historical" stroke="#1f6dce" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="predicted" stroke="#e2582c" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="lower" stroke="#f0a28a" dot={false} strokeDasharray="4 4" />
              <Line type="monotone" dataKey="upper" stroke="#f0a28a" dot={false} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <div className="split-grid">
        <SectionCard
          eyebrow="RISK ASSESSMENT"
          color="rose"
          title="Coral Stress Indicator"
          subtitle="Combined risk across heat, pH, turbidity, and light"
          rightSlot={
            <StatusPill kind={riskKind} label={`${risk.level.toUpperCase()} RISK`} />
          }
        >
          <div className="risk-card">
            <p className={`risk-value risk-value--${risk.level}`}>{risk.score.toFixed(1)}</p>
            <p>Composite bleaching risk score out of 100</p>
          </div>
        </SectionCard>

        <SectionCard eyebrow="QUALITY FORECAST" color="teal" title="Future Water Quality Projection" subtitle="Recent WQI and risk trajectory">
          <div className="chart-wrap-md">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projection}>
                <defs>
                  <linearGradient id="wqiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2a9b66" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2a9b66" stopOpacity={0.08} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
                <Tooltip />
                <Area type="monotone" dataKey="wqi" stroke="#268e5f" fill="url(#wqiGrad)" />
                <Line type="monotone" dataKey="risk" stroke="#d45831" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

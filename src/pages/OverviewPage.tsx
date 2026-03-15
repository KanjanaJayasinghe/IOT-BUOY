import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { KpiCard } from '../components/KpiCard'
import { SectionCard } from '../components/SectionCard'
import { StatusPill } from '../components/StatusPill'
import type { DashboardPageProps } from './pageTypes'
import { buildOverviewCards, computeWaterQualityIndex, latestReading, latestRisk } from '../utils/analytics'

export const OverviewPage = ({ data }: DashboardPageProps) => {
  const cards = buildOverviewCards(data)
  const reading = latestReading(data)
  const wqi = computeWaterQualityIndex(reading)
  const risk = latestRisk(data)
  let wqiKind: 'safe' | 'moderate' | 'risk' = 'risk'
  let wqiLabel = 'Risk Zone'

  if (wqi > 80) {
    wqiKind = 'safe'
    wqiLabel = 'Safe Zone'
  } else if (wqi > 60) {
    wqiKind = 'moderate'
    wqiLabel = 'Moderate Zone'
  }

  const miniSeries = data.silver.environmentalReadings.slice(-24).map((r) => ({
    t: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    value: r.temperature,
  }))

  return (
    <div className="page-grid">
      <section className="kpi-grid">
        {cards.map((card) => (
          <KpiCard key={card.title} {...card} />
        ))}
      </section>

      <div className="split-grid">
        <SectionCard
          color="emerald"
          eyebrow="WATER QUALITY"
          title="Water Quality Index"
          subtitle="Composite score derived from temperature, pH, turbidity, and light sensors"
          rightSlot={
            <StatusPill kind={wqiKind} label={wqiLabel} />
          }
        >
          <div className="wqi-panel">
            <div className="wqi-gauge" style={{ ['--value' as string]: `${wqi}` }}>
              <div className="wqi-gauge__inner">
                <p>WQI</p>
                <strong>{wqi.toFixed(1)}</strong>
                <span>/ 100</span>
              </div>
            </div>

            <div className="risk-stack">
              <h4>Bleaching Risk</h4>
              <p className={`risk-level risk-level--${risk.level}`}>{risk.level.toUpperCase()}</p>
              <p>Risk Score: {risk.score.toFixed(1)}</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard color="orange" eyebrow="LIVE MONITORING" title="Temperature Pulse" subtitle="Rolling 6-hour trend from real-time sensor feed">
          <div className="chart-wrap-lg">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={miniSeries}>
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#f97316" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
                <XAxis dataKey="t" tick={{ fontSize: 11 }} stroke="var(--ink-muted)" strokeOpacity={0.3} />
                <YAxis tick={{ fontSize: 11 }} stroke="var(--ink-muted)" strokeOpacity={0.3} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#f97316" strokeWidth={2.5} fill="url(#tempGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard color="cyan" eyebrow="GEO TRACKING" title="Live Buoy Position" subtitle="Real-time GPS location with environmental overlay">
        <div className="map-panel">
          <div className="map-panel__bg" />
          <div className="map-marker">
            <span className="map-marker__pulse" />
            <span className="map-marker__dot" />
          </div>
          <div className="map-panel__meta">
            <h4>Buoy Node A-01</h4>
            <p>Temp {reading.temperature.toFixed(1)}&deg;C | pH {reading.ph.toFixed(2)} | Turbidity {reading.turbidity.toFixed(2)} NTU</p>
          </div>
        </div>
      </SectionCard>
    </div>
  )
}

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { SectionCard } from '../components/SectionCard'
import type { DashboardPageProps } from './pageTypes'
import { computeCorrelations } from '../utils/analytics'

const labels = ['Temperature', 'pH', 'Turbidity', 'Light']

export const AnalyticsPage = ({ data }: DashboardPageProps) => {
  const readings = data.silver.environmentalReadings
  const matrix = computeCorrelations(readings.slice(-72))

  const trendSeries = data.gold.dailySummary.map((d) => ({
    date: d.date.slice(5),
    temperature: d.avgTemperature,
    ph: d.avgPh,
    turbidity: d.avgTurbidity,
    wqi: d.avgWqi,
  }))

  const relation1 = readings.slice(-72).map((r) => ({ x: r.turbidity, y: r.light }))
  const relation2 = readings.slice(-72).map((r) => ({ x: r.temperature, y: r.ph }))

  return (
    <div className="page-grid">
      <SectionCard eyebrow="CORRELATION ANALYSIS" color="violet" title="Correlation Matrix" subtitle="Relationship strength between environmental variables">
        <div className="heatmap-grid">
          {matrix.map((row, rowIdx) =>
            row.map((value, colIdx) => {
              const alpha = Math.min(1, Math.abs(value))
              const color = value >= 0 ? `rgba(56, 148, 217, ${alpha})` : `rgba(218, 93, 63, ${alpha})`
              return (
                <div key={`${rowIdx}-${colIdx}`} className="heatmap-cell" style={{ background: color }}>
                  <span>{value}</span>
                  <small>
                    {labels[rowIdx]} x {labels[colIdx]}
                  </small>
                </div>
              )
            }),
          )}
        </div>
      </SectionCard>

      <SectionCard eyebrow="TREND ANALYSIS" color="emerald" title="Environmental Trend Explorer" subtitle="Daily pattern view from Gold daily summaries">
        <div className="chart-wrap-xl">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
              <XAxis dataKey="date" />
              <Tooltip />
              <Line dataKey="temperature" stroke="#e2582c" strokeWidth={2} dot={false} />
              <Line dataKey="ph" stroke="#2f7de1" strokeWidth={2} dot={false} />
              <Line dataKey="turbidity" stroke="#b07d32" strokeWidth={2} dot={false} />
              <Line dataKey="wqi" stroke="#269b68" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <div className="split-grid">
        <SectionCard eyebrow="SCATTER ANALYSIS" color="amber" title="Turbidity vs Light" subtitle="Scatter relationship analysis">
          <div className="chart-wrap-md">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid stroke="var(--ink-muted)" strokeOpacity={0.12} />
                <XAxis dataKey="x" name="Turbidity" />
                <YAxis dataKey="y" name="Light" />
                <Tooltip />
                <Scatter data={relation1} fill="#d39a31" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard eyebrow="SCATTER ANALYSIS" color="rose" title="Temperature vs pH" subtitle="Scatter relationship analysis">
          <div className="chart-wrap-md">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid stroke="var(--ink-muted)" strokeOpacity={0.12} />
                <XAxis dataKey="x" name="Temperature" />
                <YAxis dataKey="y" name="pH" />
                <Tooltip />
                <Scatter data={relation2} fill="#2e7adf" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

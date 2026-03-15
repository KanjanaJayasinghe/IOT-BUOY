import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMemo, useState } from 'react'
import { SectionCard } from '../components/SectionCard'
import type { DashboardPageProps } from './pageTypes'

type SensorFilter = 'temperature' | 'ph' | 'turbidity' | 'light' | 'wqi'

export const HistoricalPage = ({ data }: DashboardPageProps) => {
  const [sensor, setSensor] = useState<SensorFilter>('temperature')
  const [days, setDays] = useState<number>(14)

  const filtered = useMemo(() => {
    return data.gold.dailySummary.slice(-days).map((d) => ({
      date: d.date,
      temperature: d.avgTemperature,
      ph: d.avgPh,
      turbidity: d.avgTurbidity,
      light: d.avgLight,
      wqi: d.avgWqi,
    }))
  }, [data.gold.dailySummary, days])

  return (
    <div className="page-grid">
      <SectionCard eyebrow="DATA EXPLORER" color="blue" title="Historical Data Explorer" subtitle="Interactive filtering across daily environmental summaries">
        <div className="filters-row">
          <label>
            <span>Sensor</span>
            <select value={sensor} onChange={(e) => setSensor(e.target.value as SensorFilter)}>
              <option value="temperature">Temperature</option>
              <option value="ph">pH</option>
              <option value="turbidity">Turbidity</option>
              <option value="light">Light</option>
              <option value="wqi">Water Quality Index</option>
            </select>
          </label>

          <label>
            <span>Range</span>
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
            </select>
          </label>
        </div>

        <div className="chart-wrap-xl">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={filtered}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey={sensor} fill="#2f75c8" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>
    </div>
  )
}

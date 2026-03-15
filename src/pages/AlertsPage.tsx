import { useMemo, useState } from 'react'
import { AlertList } from '../components/AlertList'
import { SectionCard } from '../components/SectionCard'
import type { DashboardPageProps } from './pageTypes'

type SeverityFilter = 'all' | 'low' | 'medium' | 'high'

export const AlertsPage = ({ data }: DashboardPageProps) => {
  const [severity, setSeverity] = useState<SeverityFilter>('all')

  const alerts = useMemo(() => {
    const ordered = data.gold.alerts.slice().sort((a, b) => b.timestamp - a.timestamp)
    if (severity === 'all') return ordered
    return ordered.filter((a) => a.severity === severity)
  }, [data.gold.alerts, severity])

  const stats = {
    total: data.gold.alerts.length,
    high: data.gold.alerts.filter((a) => a.severity === 'high').length,
    medium: data.gold.alerts.filter((a) => a.severity === 'medium').length,
    low: data.gold.alerts.filter((a) => a.severity === 'low').length,
  }

  return (
    <div className="page-grid">
      <SectionCard eyebrow="ALERT CENTER" color="rose" title="Alert Command Center" subtitle="Track and filter all environmental risk events">
        <div className="alert-stats">
          <article>
            <h4>Total</h4>
            <p>{stats.total}</p>
          </article>
          <article>
            <h4>High</h4>
            <p>{stats.high}</p>
          </article>
          <article>
            <h4>Medium</h4>
            <p>{stats.medium}</p>
          </article>
          <article>
            <h4>Low</h4>
            <p>{stats.low}</p>
          </article>
        </div>

        <div className="filters-row">
          <label>
            <span>Severity</span>
            <select value={severity} onChange={(e) => setSeverity(e.target.value as SeverityFilter)}>
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
        </div>

        <AlertList alerts={alerts} />
      </SectionCard>
    </div>
  )
}

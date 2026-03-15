import type { AlertItem } from '../types/dashboard'
import { formatDateTime } from '../utils/format'

interface AlertListProps {
  alerts: AlertItem[]
}

const severityIcon: Record<string, string> = {
  high: '\u26A0',
  medium: '\u25CF',
  low: '\u25CB',
}

export const AlertList = ({ alerts }: AlertListProps) => {
  if (alerts.length === 0) {
    return <p style={{ color: 'var(--ink-muted)', fontSize: '.86rem', fontWeight: 600, textAlign: 'center', padding: '24px 0' }}>No alerts to display</p>
  }

  return (
    <ul className="alerts-list">
      {alerts.map((alert) => (
        <li key={alert.id} className={`alert-item alert-item--${alert.severity}`}>
          <div className="alert-item__top">
            <strong>{severityIcon[alert.severity] || ''} {alert.message}</strong>
            <span>{formatDateTime(alert.timestamp)}</span>
          </div>
          <div className="alert-item__bottom">
            <span>Sensor: {alert.sensor}</span>
            <span>{alert.acknowledged ? 'Acknowledged' : 'Open'}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

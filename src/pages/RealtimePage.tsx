import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
  PolarGrid,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  XAxis,
  YAxis,
} from 'recharts'
import { AlertList } from '../components/AlertList'
import { SectionCard } from '../components/SectionCard'
import { StatusPill } from '../components/StatusPill'
import type { DashboardPageProps } from './pageTypes'

export const RealtimePage = ({ data }: DashboardPageProps) => {
  const health = data.deviceHealth
  const latestReading = data.silver.environmentalReadings.at(-1)

  const formatNumber = (value: number | null, decimals = 2, unit = '') => {
    if (value === null || Number.isNaN(value)) return '--'
    return `${value.toFixed(decimals)}${unit}`
  }

  const formatInteger = (value: number | null, unit = '') => {
    if (value === null || Number.isNaN(value)) return '--'
    return `${Math.round(value)}${unit}`
  }

  const formatText = (value: string | null) => value ?? '--'

  const timeline = data.silver.environmentalReadings.slice(-36).map((r) => ({
    time: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    temperature: r.temperature,
    ph: r.ph,
    turbidity: r.turbidity,
    light: r.light,
  }))

  const latest = timeline.at(-1)
  const gauges = [
    { name: 'Temperature', value: Math.min(100, (latest?.temperature ?? 0) * 3), fill: '#e2582c' },
    { name: 'pH', value: Math.min(100, (latest?.ph ?? 0) * 12), fill: '#2f7de1' },
    { name: 'Turbidity', value: Math.min(100, (latest?.turbidity ?? 0) * 9), fill: '#b07d32' },
    { name: 'Light', value: Math.min(100, (latest?.light ?? 0) / 10), fill: '#e0ab12' },
  ]

  const gyro = data.raw.gyro.at(-1)

  const stabilityHistory = data.gold.deviceStability.slice(-48).map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    stability: item.stabilityScore,
    movement: item.movementIntensity,
  }))

  const riskHistory = data.gold.waterQualityAndBleachingRisk.slice(-48).map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    wqi: item.waterQualityIndex,
    risk: item.riskScore,
  }))

  const deviceStatusCards = [
    { label: 'Temperature', value: formatNumber(latestReading?.temperature ?? health.water.temperature ?? null, 2, ' C') },
    { label: 'pH Level', value: formatNumber(latestReading?.ph ?? health.water.ph ?? null, 2) },
    { label: 'Turbidity', value: formatNumber(latestReading?.turbidity ?? health.water.turbidity ?? null, 2, ' NTU') },
    { label: 'Light Lux', value: formatInteger(health.water.lightLux, ' lux') },
    { label: 'Gyro Magnitude', value: formatNumber(health.gyroscope.magnitude, 2) },
    { label: 'Accel Magnitude', value: formatNumber(health.acceleration.magnitude, 2) },
    { label: 'GSM Signal', value: formatInteger(health.gsm.signalStrength, '%') },
    { label: 'SIM Battery', value: formatInteger(health.sim.batteryPercent, '%') },
    { label: 'CPU Temp', value: formatNumber(health.esp.cpuTemp, 2, ' C') },
    { label: 'ESP Uptime', value: formatInteger(health.esp.uptimeSeconds, ' s') },
  ]

  return (
    <div className="page-grid">
      <SectionCard
        title="Realtime Sensor Status Board"
        eyebrow="LIVE TELEMETRY"
        color="cyan"
        subtitle="Main live status cards from your Firebase sensor feed"
        rightSlot={<StatusPill kind={data.deviceStatus.online ? 'safe' : 'risk'} label={data.deviceStatus.online ? 'Realtime Online' : 'Realtime Offline'} />}
      >
        <div className="health-summary-grid">
          {deviceStatusCards.map((card) => (
            <article key={card.label}>
              <h4>{card.label}</h4>
              <p>{card.value}</p>
            </article>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Live Sensor Timeline" eyebrow="STREAMING DATA" color="blue" subtitle="Streaming trend of water channels from historical records">
        <div className="chart-wrap-xl">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
              <XAxis dataKey="time" minTickGap={26} tick={{ fontSize: 11 }} stroke="var(--ink-muted)" strokeOpacity={0.3} />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--ink-muted)" strokeOpacity={0.3} />
              <Legend />
              <Tooltip />
              <Line type="monotone" dataKey="temperature" stroke="#e2582c" dot={false} strokeWidth={2.5} />
              <Line type="monotone" dataKey="ph" stroke="#2f7de1" dot={false} strokeWidth={2.5} />
              <Line type="monotone" dataKey="turbidity" stroke="#b07d32" dot={false} strokeWidth={2.5} />
              <Line type="monotone" dataKey="light" stroke="#e0ab12" dot={false} strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <div className="split-grid">
        <SectionCard title="Quick Sensor Gauges" eyebrow="SENSOR GAUGES" color="violet" subtitle="Current normalized level by sensor">
          <div className="gauge-grid">
            {gauges.map((gauge) => (
              <div key={gauge.name} className="gauge-item">
                <ResponsiveContainer width="100%" height={180}>
                  <RadialBarChart
                    innerRadius="40%"
                    outerRadius="92%"
                    data={[gauge]}
                    startAngle={180}
                    endAngle={0}
                    barSize={18}
                  >
                    <PolarGrid gridType="circle" />
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar dataKey="value" background fill={gauge.fill} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <h4>{gauge.name}</h4>
                <p>{gauge.value.toFixed(0)}%</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Buoy Motion" eyebrow="3D ORIENTATION" color="teal" subtitle="Gyroscope orientation snapshot">
          <div className="motion-widget">
            <div className="motion-cube" style={{ transform: `rotateX(${gyro?.x ?? 0}deg) rotateY(${gyro?.y ?? 0}deg) rotateZ(${gyro?.z ?? 0}deg)` }} />
            <div className="motion-readings">
              <p>X Tilt: {(gyro?.x ?? 0).toFixed(2)} deg</p>
              <p>Y Tilt: {(gyro?.y ?? 0).toFixed(2)} deg</p>
              <p>Z Rotation: {(gyro?.z ?? 0).toFixed(2)} deg</p>
              <p>Accel Magnitude: {formatNumber(health.acceleration.magnitude, 2)}</p>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="split-grid">
        <SectionCard title="Historical Device Stability" eyebrow="STABILITY ANALYSIS" color="emerald" subtitle="Stability score and movement intensity over time">
          <div className="chart-wrap-md">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stabilityHistory}>
                <defs>
                  <linearGradient id="realtimeStabilityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
                <XAxis dataKey="time" minTickGap={22} tick={{ fontSize: 11 }} stroke="var(--ink-muted)" strokeOpacity={0.3} />
                <YAxis tick={{ fontSize: 11 }} stroke="var(--ink-muted)" strokeOpacity={0.3} />
                <Tooltip />
                <Area type="monotone" dataKey="stability" stroke="#0284c7" fill="url(#realtimeStabilityGrad)" strokeWidth={2} />
                <Line type="monotone" dataKey="movement" stroke="#7c3aed" dot={false} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Historical Risk + WQI" eyebrow="RISK MONITORING" color="orange" subtitle="Water quality index and calculated risk score trend">
          <div className="chart-wrap-md">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
                <XAxis dataKey="time" minTickGap={22} tick={{ fontSize: 11 }} stroke="var(--ink-muted)" strokeOpacity={0.3} />
                <YAxis tick={{ fontSize: 11 }} stroke="var(--ink-muted)" strokeOpacity={0.3} />
                <Tooltip />
                <Legend />
                <Bar dataKey="wqi" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="risk" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Full Device Health Snapshot" eyebrow="DEVICE TELEMETRY" color="amber" subtitle="All current telemetry keys from connectivity, ESP, SIM, motion and water sensors">
        <div className="health-detail-grid">
          <div className="health-detail-item"><span>GSM IP Address</span><strong>{formatText(health.gsm.ipAddress)}</strong></div>
          <div className="health-detail-item"><span>GSM Network</span><strong>{formatText(health.gsm.networkStatus)}</strong></div>
          <div className="health-detail-item"><span>GSM Operator</span><strong>{formatText(health.gsm.operator)}</strong></div>
          <div className="health-detail-item"><span>GSM Signal</span><strong>{formatInteger(health.gsm.signalStrength, '%')}</strong></div>
          <div className="health-detail-item"><span>SIM Status</span><strong>{formatText(health.sim.status)}</strong></div>
          <div className="health-detail-item"><span>SIM Battery</span><strong>{formatInteger(health.sim.batteryPercent, '%')}</strong></div>
          <div className="health-detail-item"><span>SIM Voltage</span><strong>{formatNumber(health.sim.batteryVoltage, 2, ' V')}</strong></div>
          <div className="health-detail-item"><span>ESP CPU Temp</span><strong>{formatNumber(health.esp.cpuTemp, 2, ' C')}</strong></div>
          <div className="health-detail-item"><span>ESP Flash Size</span><strong>{formatInteger(health.esp.flashSize, ' MB')}</strong></div>
          <div className="health-detail-item"><span>ESP Free Heap</span><strong>{formatInteger(health.esp.freeHeap, ' bytes')}</strong></div>
          <div className="health-detail-item"><span>ESP Hall Sensor</span><strong>{formatInteger(health.esp.hallSensor)}</strong></div>
          <div className="health-detail-item"><span>Accel X / Y / Z</span><strong>{`${formatNumber(health.acceleration.x)} / ${formatNumber(health.acceleration.y)} / ${formatNumber(health.acceleration.z)}`}</strong></div>
          <div className="health-detail-item"><span>Gyro X / Y / Z</span><strong>{`${formatNumber(health.gyroscope.x)} / ${formatNumber(health.gyroscope.y)} / ${formatNumber(health.gyroscope.z)}`}</strong></div>
          <div className="health-detail-item"><span>Light (raw / lux)</span><strong>{`${formatInteger(health.water.light)} / ${formatInteger(health.water.lightLux, ' lux')}`}</strong></div>
          <div className="health-detail-item"><span>Turbidity Voltage</span><strong>{formatNumber(health.water.turbidityVoltage, 2, ' V')}</strong></div>
          <div className="health-detail-item"><span>Solar Charging</span><strong>{data.deviceStatus.solarCharging ? 'Active' : 'Inactive'}</strong></div>
        </div>
      </SectionCard>

      <SectionCard title="Realtime Alerts" eyebrow="LIVE ALERTS" color="rose" subtitle="High priority environmental events">
        <AlertList alerts={data.gold.alerts.slice().sort((a, b) => b.timestamp - a.timestamp).slice(0, 5)} />
      </SectionCard>
    </div>
  )
}

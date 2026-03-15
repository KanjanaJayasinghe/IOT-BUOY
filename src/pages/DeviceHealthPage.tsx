import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { SectionCard } from '../components/SectionCard'
import { StatusPill } from '../components/StatusPill'
import type { DashboardPageProps } from './pageTypes'

export const DeviceHealthPage = ({ data }: DashboardPageProps) => {
  const status = data.deviceStatus
  const health = data.deviceHealth

  const formatNumber = (value: number | null, decimals = 2, unit = '') => {
    if (value === null) return '--'
    return `${value.toFixed(decimals)}${unit}`
  }

  const formatInteger = (value: number | null, unit = '') => {
    if (value === null) return '--'
    return `${Math.round(value)}${unit}`
  }

  const formatText = (value: string | null) => value ?? '--'

  const formatUptime = (seconds: number | null) => {
    if (seconds === null || seconds < 0) return '--'
    const total = Math.floor(seconds)
    const days = Math.floor(total / 86400)
    const hours = Math.floor((total % 86400) / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    if (days > 0) return `${days}d ${hours}h ${minutes}m`
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const stabilitySeries = data.gold.deviceStability.slice(-36).map((d) => ({
    timestamp: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    stability: d.stabilityScore,
    movement: d.movementIntensity,
  }))

  const vectorSeries = [
    { name: 'Accel X', value: Math.abs(health.acceleration.x ?? 0), color: '#2563eb' },
    { name: 'Accel Y', value: Math.abs(health.acceleration.y ?? 0), color: '#3b82f6' },
    { name: 'Accel Z', value: Math.abs(health.acceleration.z ?? 0), color: '#60a5fa' },
    { name: 'Gyro X', value: Math.abs(health.gyroscope.x ?? 0), color: '#7c3aed' },
    { name: 'Gyro Y', value: Math.abs(health.gyroscope.y ?? 0), color: '#8b5cf6' },
    { name: 'Gyro Z', value: Math.abs(health.gyroscope.z ?? 0), color: '#a78bfa' },
  ]

  const coverageFields = [
    health.acceleration.x,
    health.acceleration.y,
    health.acceleration.z,
    health.gyroscope.x,
    health.gyroscope.y,
    health.gyroscope.z,
    health.esp.cpuTemp,
    health.esp.flashSize,
    health.esp.freeHeap,
    health.esp.hallSensor,
    health.esp.uptimeSeconds,
    health.gsm.ipAddress,
    health.gsm.networkStatus,
    health.gsm.operator,
    health.gsm.signalStrength,
    health.sim.status,
    health.sim.batteryPercent,
    health.sim.batteryVoltage,
    health.water.temperature,
    health.water.ph,
    health.water.turbidity,
    health.water.turbidityVoltage,
    health.water.light,
    health.water.lightLux,
  ]
  const availableCount = coverageFields.filter((field) => field !== null).length
  const telemetryCoverage = Math.round((availableCount / coverageFields.length) * 100)

  return (
    <div className="page-grid">
      <SectionCard
        color="emerald"
        eyebrow="SYSTEM STATUS"
        title="Device Health Overview"
        subtitle="Live telemetry from controller, connectivity, motion, and water probes"
        rightSlot={<StatusPill kind={status.online ? 'safe' : 'risk'} label={status.online ? 'Online' : 'Offline'} />}
      >
        <div className="health-summary-grid">
          <article>
            <h4>Telemetry Coverage</h4>
            <p>{telemetryCoverage}%</p>
          </article>
          <article>
            <h4>Signal Strength</h4>
            <p>{status.signalStrength}%</p>
          </article>
          <article>
            <h4>SIM Battery</h4>
            <p>{status.battery}%</p>
          </article>
          <article>
            <h4>ESP Uptime</h4>
            <p>{formatUptime(health.esp.uptimeSeconds)}</p>
          </article>
          <article>
            <h4>Last Seen</h4>
            <p>{new Date(status.lastSeen).toLocaleString()}</p>
          </article>
        </div>
      </SectionCard>

      <div className="split-grid">
        <SectionCard color="cyan" eyebrow="NETWORK" title="Connectivity + SIM" subtitle="GSM and SIM runtime diagnostics">
          <div className="health-detail-grid">
            <div className="health-detail-item"><span>GSM IP Address</span><strong>{formatText(health.gsm.ipAddress)}</strong></div>
            <div className="health-detail-item"><span>GSM Network</span><strong>{formatText(health.gsm.networkStatus)}</strong></div>
            <div className="health-detail-item"><span>GSM Operator</span><strong>{formatText(health.gsm.operator)}</strong></div>
            <div className="health-detail-item"><span>GSM Signal</span><strong>{formatInteger(health.gsm.signalStrength, '%')}</strong></div>
            <div className="health-detail-item"><span>SIM Status</span><strong>{formatText(health.sim.status)}</strong></div>
            <div className="health-detail-item"><span>SIM Battery</span><strong>{formatInteger(health.sim.batteryPercent, '%')}</strong></div>
            <div className="health-detail-item"><span>SIM Voltage</span><strong>{formatNumber(health.sim.batteryVoltage, 2, ' V')}</strong></div>
            <div className="health-detail-item"><span>Solar Charging</span><strong>{status.solarCharging ? 'Active' : 'Inactive'}</strong></div>
          </div>
        </SectionCard>

        <SectionCard color="amber" eyebrow="CONTROLLER" title="ESP Diagnostics" subtitle="Controller-level hardware state">
          <div className="health-detail-grid">
            <div className="health-detail-item"><span>CPU Temperature</span><strong>{formatNumber(health.esp.cpuTemp, 2, ' C')}</strong></div>
            <div className="health-detail-item"><span>Flash Size</span><strong>{formatInteger(health.esp.flashSize, ' MB')}</strong></div>
            <div className="health-detail-item"><span>Free Heap</span><strong>{formatInteger(health.esp.freeHeap, ' bytes')}</strong></div>
            <div className="health-detail-item"><span>Hall Sensor</span><strong>{formatInteger(health.esp.hallSensor)}</strong></div>
            <div className="health-detail-item"><span>Uptime (seconds)</span><strong>{formatInteger(health.esp.uptimeSeconds, ' s')}</strong></div>
            <div className="health-detail-item"><span>Online State</span><strong>{status.online ? 'Connected' : 'Offline'}</strong></div>
          </div>
        </SectionCard>
      </div>

      <SectionCard color="blue" eyebrow="SENSOR CHANNELS" title="Water + Motion Sensor Channels" subtitle="Current raw values from all available probes">
        <div className="health-channel-grid">
          <article className="health-channel-card">
            <h4>Acceleration (accel_x/y/z)</h4>
            <p>X: {formatNumber(health.acceleration.x)}</p>
            <p>Y: {formatNumber(health.acceleration.y)}</p>
            <p>Z: {formatNumber(health.acceleration.z)}</p>
            <p>Magnitude: {formatNumber(health.acceleration.magnitude)}</p>
          </article>
          <article className="health-channel-card">
            <h4>Gyroscope (gyro_x/y/z)</h4>
            <p>X: {formatNumber(health.gyroscope.x)}</p>
            <p>Y: {formatNumber(health.gyroscope.y)}</p>
            <p>Z: {formatNumber(health.gyroscope.z)}</p>
            <p>Magnitude: {formatNumber(health.gyroscope.magnitude)}</p>
          </article>
          <article className="health-channel-card">
            <h4>Aquatic Channels</h4>
            <p>Temperature: {formatNumber(health.water.temperature, 2, ' C')}</p>
            <p>pH: {formatNumber(health.water.ph, 2)}</p>
            <p>Turbidity: {formatNumber(health.water.turbidity, 2, ' NTU')}</p>
            <p>Turbidity Voltage: {formatNumber(health.water.turbidityVoltage, 2, ' V')}</p>
            <p>Light Raw: {formatNumber(health.water.light, 0)}</p>
            <p>Light Lux: {formatNumber(health.water.lightLux, 0, ' lux')}</p>
          </article>
        </div>
      </SectionCard>

      <div className="split-grid">
        <SectionCard color="teal" eyebrow="MOTION ANALYTICS" title="Stability Trend" subtitle="Movement intensity and stability score over recent stream">
          <div className="chart-wrap-md">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stabilitySeries}>
                <defs>
                  <linearGradient id="stableGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2b7f8d" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2b7f8d" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
                <Tooltip />
                <XAxis dataKey="timestamp" tickMargin={8} minTickGap={30} />
                <YAxis />
                <Area type="monotone" dataKey="stability" stroke="#1b6f7f" fill="url(#stableGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard color="violet" eyebrow="VECTOR ANALYSIS" title="Vector Magnitude Monitor" subtitle="Instant acceleration and gyroscope axis intensity">
          <div className="chart-wrap-md">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vectorSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-muted)" strokeOpacity={0.12} />
                <Tooltip />
                <XAxis dataKey="name" tickMargin={8} minTickGap={18} />
                <YAxis />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {vectorSeries.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard color="orange" eyebrow="DATA CHANNELS" title="Raw Channel Inventory" subtitle="Mapped fields from /sensors in Firebase">
        <div className="health-keys-grid">
          <span>accel_x</span>
          <span>accel_y</span>
          <span>accel_z</span>
          <span>esp_cpu_temp</span>
          <span>esp_flash_size</span>
          <span>esp_free_heap</span>
          <span>esp_hall_sensor</span>
          <span>esp_uptime_seconds</span>
          <span>gsm_ip_address</span>
          <span>gsm_network_status</span>
          <span>gsm_operator</span>
          <span>gsm_signal_strength</span>
          <span>gyro_x</span>
          <span>gyro_y</span>
          <span>gyro_z</span>
          <span>light</span>
          <span>light_lux</span>
          <span>ph</span>
          <span>sim_battery_percent</span>
          <span>sim_battery_voltage</span>
          <span>sim_status</span>
          <span>temperature</span>
          <span>turbidity</span>
          <span>turbidity_voltage</span>
        </div>
      </SectionCard>
    </div>
  )
}

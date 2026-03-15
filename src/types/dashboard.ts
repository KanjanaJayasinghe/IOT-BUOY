export type SensorKind = 'temperature' | 'ph' | 'turbidity' | 'light' | 'gyro'

export type TrendDirection = 'up' | 'down' | 'steady'

export interface SensorPoint {
  timestamp: number
  value: number
}

export interface GyroReading {
  timestamp: number
  x: number
  y: number
  z: number
}

export interface DeviceStatus {
  online: boolean
  signalStrength: number
  battery: number
  solarCharging: boolean
  lastSeen: number
}

export interface DeviceHealthMetrics {
  acceleration: {
    x: number | null
    y: number | null
    z: number | null
    magnitude: number | null
  }
  gyroscope: {
    x: number | null
    y: number | null
    z: number | null
    magnitude: number | null
  }
  esp: {
    cpuTemp: number | null
    flashSize: number | null
    freeHeap: number | null
    hallSensor: number | null
    uptimeSeconds: number | null
  }
  gsm: {
    ipAddress: string | null
    networkStatus: string | null
    operator: string | null
    signalStrength: number | null
  }
  sim: {
    status: string | null
    batteryPercent: number | null
    batteryVoltage: number | null
  }
  water: {
    temperature: number | null
    ph: number | null
    turbidity: number | null
    turbidityVoltage: number | null
    light: number | null
    lightLux: number | null
  }
}

export interface EnvironmentalReading {
  timestamp: number
  temperature: number
  ph: number
  turbidity: number
  light: number
}

export interface AlertItem {
  id: string
  timestamp: number
  severity: 'low' | 'medium' | 'high'
  message: string
  sensor: SensorKind
  acknowledged: boolean
}

export interface ForecastPoint {
  timestamp: number
  historical?: number
  predicted?: number
  lower?: number
  upper?: number
}

export interface DashboardData {
  raw: {
    temperature: SensorPoint[]
    ph: SensorPoint[]
    turbidity: SensorPoint[]
    light: SensorPoint[]
    gyro: GyroReading[]
  }
  silver: {
    environmentalReadings: EnvironmentalReading[]
  }
  gold: {
    waterQualityAndBleachingRisk: Array<{
      timestamp: number
      waterQualityIndex: number
      bleachingRisk: 'low' | 'moderate' | 'high'
      riskScore: number
    }>
    alerts: AlertItem[]
    dailySummary: Array<{
      date: string
      avgTemperature: number
      avgPh: number
      avgTurbidity: number
      avgLight: number
      avgWqi: number
    }>
    deviceStability: Array<{
      timestamp: number
      stabilityScore: number
      movementIntensity: number
    }>
    forecast: ForecastPoint[]
  }
  deviceStatus: DeviceStatus
  deviceHealth: DeviceHealthMetrics
}

export interface KpiCardData {
  title: string
  value: string
  status: string
  trend: TrendDirection
  color: string
}

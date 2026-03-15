import type { DashboardData, EnvironmentalReading } from '../types/dashboard'

const defaultTimestamp = Date.now()

export const emptyEnvironmentalReading: EnvironmentalReading = {
  timestamp: defaultTimestamp,
  temperature: 0,
  ph: 0,
  turbidity: 0,
  light: 0,
}

export const emptyDashboardData: DashboardData = {
  raw: {
    temperature: [],
    ph: [],
    turbidity: [],
    light: [],
    gyro: [],
  },
  silver: {
    environmentalReadings: [],
  },
  gold: {
    waterQualityAndBleachingRisk: [],
    alerts: [],
    dailySummary: [],
    deviceStability: [],
    forecast: [],
  },
  deviceStatus: {
    online: false,
    signalStrength: 0,
    battery: 0,
    solarCharging: false,
    lastSeen: 0,
  },
  deviceHealth: {
    acceleration: {
      x: null,
      y: null,
      z: null,
      magnitude: null,
    },
    gyroscope: {
      x: null,
      y: null,
      z: null,
      magnitude: null,
    },
    esp: {
      cpuTemp: null,
      flashSize: null,
      freeHeap: null,
      hallSensor: null,
      uptimeSeconds: null,
    },
    gsm: {
      ipAddress: null,
      networkStatus: null,
      operator: null,
      signalStrength: null,
    },
    sim: {
      status: null,
      batteryPercent: null,
      batteryVoltage: null,
    },
    water: {
      temperature: null,
      ph: null,
      turbidity: null,
      turbidityVoltage: null,
      light: null,
      lightLux: null,
    },
  },
}

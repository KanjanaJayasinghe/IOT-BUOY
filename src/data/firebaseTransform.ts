import { emptyDashboardData } from './emptyData'
import type { AlertItem, DashboardData, DeviceHealthMetrics, DeviceStatus, EnvironmentalReading, GyroReading, SensorKind, SensorPoint } from '../types/dashboard'
import { clamp } from '../utils/format'

interface FirebaseNode {
  [key: string]: unknown
}

const isRecord = (value: unknown): value is FirebaseNode => {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const toNumber = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

const toText = (value: unknown): string | null => {
  if (typeof value === 'string' && value.trim().length > 0) return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return null
}

const toTimestamp = (key: string, value: unknown, fallback: number): number => {
  if (isRecord(value)) {
    const fromValue = toNumber(value.timestamp)
    if (fromValue !== null) return fromValue
  }

  const fromKey = Number(key)
  if (Number.isFinite(fromKey) && fromKey > 0) return fromKey
  return fallback
}

const extractValue = (value: unknown, sensor: SensorKind): number | null => {
  const direct = toNumber(value)
  if (direct !== null) return direct

  if (!isRecord(value)) return null

  const candidates = [
    value.value,
    value.reading,
    value.current,
    value[sensor],
    value.level,
    value.avg,
  ]

  for (const candidate of candidates) {
    const num = toNumber(candidate)
    if (num !== null) return num
  }

  return null
}

const extractLatestNumber = (value: unknown, depth = 0): number | null => {
  if (depth > 6) return null

  const direct = toNumber(value)
  if (direct !== null) return direct

  if (!isRecord(value)) return null

  const immediateCandidates = [
    value.value,
    value.reading,
    value.current,
    value.level,
    value.avg,
    value.latest,
  ]

  for (const candidate of immediateCandidates) {
    const parsed = toNumber(candidate)
    if (parsed !== null) return parsed
  }

  const entries = Object.entries(value)
    .sort(([leftKey, leftValue], [rightKey, rightValue]) => {
      return toTimestamp(leftKey, leftValue, 0) - toTimestamp(rightKey, rightValue, 0)
    })

  for (let index = entries.length - 1; index >= 0; index -= 1) {
    const [, candidate] = entries[index]
    const parsed = extractLatestNumber(candidate, depth + 1)
    if (parsed !== null) return parsed
  }

  return null
}

const extractLatestText = (value: unknown, depth = 0): string | null => {
  if (depth > 6) return null

  const direct = toText(value)
  if (direct !== null) return direct

  if (!isRecord(value)) return null

  const immediateCandidates = [
    value.value,
    value.status,
    value.current,
    value.latest,
    value.operator,
  ]

  for (const candidate of immediateCandidates) {
    const parsed = toText(candidate)
    if (parsed !== null) return parsed
  }

  const entries = Object.entries(value)
    .sort(([leftKey, leftValue], [rightKey, rightValue]) => {
      return toTimestamp(leftKey, leftValue, 0) - toTimestamp(rightKey, rightValue, 0)
    })

  for (let index = entries.length - 1; index >= 0; index -= 1) {
    const [, candidate] = entries[index]
    const parsed = extractLatestText(candidate, depth + 1)
    if (parsed !== null) return parsed
  }

  return null
}

const parseSensorSeries = (source: unknown, sensor: SensorKind): SensorPoint[] => {
  const now = Date.now()
  if (source === undefined || source === null) return []

  const scalar = extractValue(source, sensor)
  if (scalar !== null) {
    return [{ timestamp: now, value: scalar }]
  }

  if (!isRecord(source)) return []

  return Object.entries(source)
    .map(([key, value], index) => {
      const numericValue = extractValue(value, sensor)
      if (numericValue === null) return null

      return {
        timestamp: toTimestamp(key, value, now + index),
        value: numericValue,
      }
    })
    .filter((item): item is SensorPoint => item !== null)
    .sort((left, right) => left.timestamp - right.timestamp)
}

const parseGyroSeries = (source: unknown): GyroReading[] => {
  const now = Date.now()
  if (!source) return []

  if (isRecord(source) && ['x', 'y', 'z'].some((axis) => axis in source)) {
    return [{
      timestamp: toTimestamp('0', source, now),
      x: toNumber(source.x) ?? 0,
      y: toNumber(source.y) ?? 0,
      z: toNumber(source.z) ?? 0,
    }]
  }

  if (!isRecord(source)) return []

  return Object.entries(source)
    .map(([key, value], index) => {
      if (!isRecord(value)) return null
      return {
        timestamp: toTimestamp(key, value, now + index),
        x: toNumber(value.x) ?? 0,
        y: toNumber(value.y) ?? 0,
        z: toNumber(value.z) ?? 0,
      }
    })
    .filter((item): item is GyroReading => item !== null)
    .sort((left, right) => left.timestamp - right.timestamp)
}

const mergeEnvironmentalReadings = (raw: DashboardData['raw']): EnvironmentalReading[] => {
  const bucket = new Map<number, Partial<EnvironmentalReading>>()

  const ingest = (sensor: 'temperature' | 'ph' | 'turbidity' | 'light', series: SensorPoint[]) => {
    for (const point of series) {
      const current = bucket.get(point.timestamp) ?? { timestamp: point.timestamp }
      if (sensor === 'temperature') {
        current[sensor] = point.value
      } else if (sensor === 'ph') {
        current.ph = point.value
      } else if (sensor === 'turbidity') {
        current.turbidity = point.value
      } else {
        current.light = point.value
      }
      bucket.set(point.timestamp, current)
    }
  }

  ingest('temperature', raw.temperature)
  ingest('ph', raw.ph)
  ingest('turbidity', raw.turbidity)
  ingest('light', raw.light)

  const timestamps = Array.from(bucket.keys()).sort((left, right) => left - right)
  if (!timestamps.length) return []

  const lastKnown = { temperature: 0, ph: 0, turbidity: 0, light: 0 }

  return timestamps.map((timestamp) => {
    const partial = bucket.get(timestamp) ?? {}
    if (typeof partial.temperature === 'number') lastKnown.temperature = partial.temperature
    if (typeof partial.ph === 'number') lastKnown.ph = partial.ph
    if (typeof partial.turbidity === 'number') lastKnown.turbidity = partial.turbidity
    if (typeof partial.light === 'number') lastKnown.light = partial.light

    return {
      timestamp,
      temperature: lastKnown.temperature,
      ph: lastKnown.ph,
      turbidity: lastKnown.turbidity,
      light: lastKnown.light,
    }
  })
}

const computeWaterQualityIndex = (reading: EnvironmentalReading): number => {
  const tempScore = clamp(100 - Math.abs(27 - reading.temperature) * 17, 0, 100)
  const phScore = clamp(100 - Math.abs(8 - reading.ph) * 45, 0, 100)
  const turbidityScore = clamp(100 - reading.turbidity * 8, 0, 100)
  const lightScore = clamp(100 - Math.abs(700 - reading.light) / 10, 0, 100)

  return Number(((tempScore + phScore + turbidityScore + lightScore) / 4).toFixed(2))
}

const buildRisk = (readings: EnvironmentalReading[]) => {
  return readings.map((reading) => {
    const waterQualityIndex = computeWaterQualityIndex(reading)
    const riskScore = Math.max(0, 100 - waterQualityIndex + Math.max(0, reading.temperature - 28.5) * 12)
    let bleachingRisk: 'low' | 'moderate' | 'high' = 'low'

    if (riskScore > 70) {
      bleachingRisk = 'high'
    } else if (riskScore > 45) {
      bleachingRisk = 'moderate'
    }

    return {
      timestamp: reading.timestamp,
      waterQualityIndex,
      bleachingRisk,
      riskScore: Number(riskScore.toFixed(2)),
    }
  })
}

const buildAlerts = (readings: EnvironmentalReading[], gyro: GyroReading[]): AlertItem[] => {
  const latest = readings.at(-1)
  const latestGyro = gyro.at(-1)
  const alerts: AlertItem[] = []

  if (!latest) return alerts

  if (latest.temperature > 29) {
    alerts.push({
      id: `temperature-${latest.timestamp}`,
      timestamp: latest.timestamp,
      severity: 'high',
      message: 'High temperature detected.',
      sensor: 'temperature',
      acknowledged: false,
    })
  }

  if (latest.ph < 7.6 || latest.ph > 8.4) {
    alerts.push({
      id: `ph-${latest.timestamp}`,
      timestamp: latest.timestamp,
      severity: 'medium',
      message: 'pH is outside the expected water quality band.',
      sensor: 'ph',
      acknowledged: false,
    })
  }

  if (latest.turbidity > 8) {
    alerts.push({
      id: `turbidity-${latest.timestamp}`,
      timestamp: latest.timestamp,
      severity: 'high',
      message: 'Turbidity spike detected.',
      sensor: 'turbidity',
      acknowledged: false,
    })
  }

  const tilt = latestGyro ? Math.abs(latestGyro.x) + Math.abs(latestGyro.y) + Math.abs(latestGyro.z) : 0
  if (tilt > 20) {
    alerts.push({
      id: `gyro-${latestGyro?.timestamp ?? latest.timestamp}`,
      timestamp: latestGyro?.timestamp ?? latest.timestamp,
      severity: 'medium',
      message: 'Buoy instability detected from gyroscope movement.',
      sensor: 'gyro',
      acknowledged: false,
    })
  }

  return alerts.sort((left, right) => right.timestamp - left.timestamp)
}

const buildDailySummary = (readings: EnvironmentalReading[]) => {
  const groups = new Map<string, EnvironmentalReading[]>()

  for (const reading of readings) {
    const date = new Date(reading.timestamp).toISOString().slice(0, 10)
    const current = groups.get(date) ?? []
    current.push(reading)
    groups.set(date, current)
  }

  return Array.from(groups.entries()).map(([date, items]) => {
    const average = (selector: (item: EnvironmentalReading) => number) =>
      Number((items.reduce((sum, item) => sum + selector(item), 0) / items.length).toFixed(2))

    return {
      date,
      avgTemperature: average((item) => item.temperature),
      avgPh: average((item) => item.ph),
      avgTurbidity: average((item) => item.turbidity),
      avgLight: average((item) => item.light),
      avgWqi: Number((items.reduce((sum, item) => sum + computeWaterQualityIndex(item), 0) / items.length).toFixed(2)),
    }
  })
}

const buildDeviceStability = (gyro: GyroReading[]) => {
  return gyro.map((item) => {
    const movementIntensity = Number((Math.abs(item.x) + Math.abs(item.y) + Math.abs(item.z)).toFixed(2))
    return {
      timestamp: item.timestamp,
      movementIntensity,
      stabilityScore: Number(clamp(100 - movementIntensity * 2.5, 0, 100).toFixed(2)),
    }
  })
}

const buildForecast = (readings: EnvironmentalReading[]) => {
  const recent = readings.slice(-12)
  if (!recent.length) return []

  const historical = recent.map((item) => ({ timestamp: item.timestamp, historical: item.temperature }))
  const deltas = recent.slice(1).map((item, index) => item.temperature - recent[index].temperature)
  const avgDelta = deltas.length
    ? deltas.reduce((sum, value) => sum + value, 0) / deltas.length
    : 0

  const lastTimestamp = recent.at(-1)?.timestamp ?? Date.now()
  const lastValue = recent.at(-1)?.temperature ?? 0
  const predictions = Array.from({ length: 8 }, (_, index) => {
    const predicted = Number((lastValue + avgDelta * (index + 1)).toFixed(2))
    return {
      timestamp: lastTimestamp + (index + 1) * 60 * 60 * 1000,
      predicted,
      lower: Number((predicted - 0.5).toFixed(2)),
      upper: Number((predicted + 0.5).toFixed(2)),
    }
  })

  return [...historical, ...predictions]
}

const getSensorNumber = (root: FirebaseNode, sensors: FirebaseNode, ...keys: string[]): number | null => {
  for (const key of keys) {
    if (key in sensors) {
      const numeric = extractLatestNumber(sensors[key])
      if (numeric !== null) return numeric
    }

    if (key in root) {
      const numeric = extractLatestNumber(root[key])
      if (numeric !== null) return numeric
    }
  }

  return null
}

const getSensorText = (root: FirebaseNode, sensors: FirebaseNode, ...keys: string[]): string | null => {
  for (const key of keys) {
    if (key in sensors) {
      const text = extractLatestText(sensors[key])
      if (text !== null) return text
    }

    if (key in root) {
      const text = extractLatestText(root[key])
      if (text !== null) return text
    }
  }

  return null
}

const deriveDeviceHealth = (root: FirebaseNode): DeviceHealthMetrics => {
  const sensors = isRecord(root.sensors) ? root.sensors : {}

  const accelX = getSensorNumber(root, sensors, 'accel_x')
  const accelY = getSensorNumber(root, sensors, 'accel_y')
  const accelZ = getSensorNumber(root, sensors, 'accel_z')
  const gyroX = getSensorNumber(root, sensors, 'gyro_x')
  const gyroY = getSensorNumber(root, sensors, 'gyro_y')
  const gyroZ = getSensorNumber(root, sensors, 'gyro_z')

  const accelMagnitude = accelX !== null && accelY !== null && accelZ !== null
    ? Number(Math.sqrt(accelX * accelX + accelY * accelY + accelZ * accelZ).toFixed(2))
    : null

  const gyroMagnitude = gyroX !== null && gyroY !== null && gyroZ !== null
    ? Number(Math.sqrt(gyroX * gyroX + gyroY * gyroY + gyroZ * gyroZ).toFixed(2))
    : null

  return {
    acceleration: {
      x: accelX,
      y: accelY,
      z: accelZ,
      magnitude: accelMagnitude,
    },
    gyroscope: {
      x: gyroX,
      y: gyroY,
      z: gyroZ,
      magnitude: gyroMagnitude,
    },
    esp: {
      cpuTemp: getSensorNumber(root, sensors, 'esp_cpu_temp'),
      flashSize: getSensorNumber(root, sensors, 'esp_flash_size'),
      freeHeap: getSensorNumber(root, sensors, 'esp_free_heap'),
      hallSensor: getSensorNumber(root, sensors, 'esp_hall_sensor'),
      uptimeSeconds: getSensorNumber(root, sensors, 'esp_uptime_seconds'),
    },
    gsm: {
      ipAddress: getSensorText(root, sensors, 'gsm_ip_address'),
      networkStatus: getSensorText(root, sensors, 'gsm_network_status'),
      operator: getSensorText(root, sensors, 'gsm_operator'),
      signalStrength: getSensorNumber(root, sensors, 'gsm_signal_strength'),
    },
    sim: {
      status: getSensorText(root, sensors, 'sim_status'),
      batteryPercent: getSensorNumber(root, sensors, 'sim_battery_percent'),
      batteryVoltage: getSensorNumber(root, sensors, 'sim_battery_voltage'),
    },
    water: {
      temperature: getSensorNumber(root, sensors, 'temperature'),
      ph: getSensorNumber(root, sensors, 'ph'),
      turbidity: getSensorNumber(root, sensors, 'turbidity'),
      turbidityVoltage: getSensorNumber(root, sensors, 'turbidity_voltage'),
      light: getSensorNumber(root, sensors, 'light'),
      lightLux: getSensorNumber(root, sensors, 'light_lux'),
    },
  }
}

const deriveDeviceStatus = (root: FirebaseNode, lastTimestamp: number): DeviceStatus => {
  const deviceStatusNode = isRecord(root.deviceStatus) ? root.deviceStatus : {}
  const sensors = isRecord(root.sensors) ? root.sensors : {}
  const signalStrength = extractLatestNumber(deviceStatusNode.signalStrength) ?? getSensorNumber(root, sensors, 'gsm_signal_strength') ?? 0
  const battery = extractLatestNumber(deviceStatusNode.battery) ?? getSensorNumber(root, sensors, 'sim_battery_percent') ?? 0
  const solarCharging = Boolean(deviceStatusNode.solarCharging)
  const statusTimestamp = extractLatestNumber(deviceStatusNode.lastSeen) ?? lastTimestamp
  const online = lastTimestamp > 0 && Date.now() - lastTimestamp < 30 * 60 * 1000

  return {
    online,
    signalStrength,
    battery,
    solarCharging,
    lastSeen: statusTimestamp,
  }
}

const readSensorNode = (root: FirebaseNode, name: SensorKind): unknown => {
  if (isRecord(root.dashboard) && isRecord(root.dashboard.raw) && name in root.dashboard.raw) {
    return root.dashboard.raw[name]
  }

  if (isRecord(root.raw) && name in root.raw) {
    return root.raw[name]
  }

  if (isRecord(root.sensors) && name in root.sensors) {
    return root.sensors[name]
  }

  if (name in root) {
    return root[name]
  }

  return undefined
}

export const transformFirebaseSnapshot = (snapshotValue: unknown): DashboardData => {
  if (!isRecord(snapshotValue)) return emptyDashboardData

  const sensors = isRecord(snapshotValue.sensors) ? snapshotValue.sensors : {}

  const raw = {
    temperature: parseSensorSeries(readSensorNode(snapshotValue, 'temperature'), 'temperature'),
    ph: parseSensorSeries(readSensorNode(snapshotValue, 'ph'), 'ph'),
    turbidity: parseSensorSeries(readSensorNode(snapshotValue, 'turbidity'), 'turbidity'),
    light: parseSensorSeries(readSensorNode(snapshotValue, 'light'), 'light'),
    gyro: parseGyroSeries(readSensorNode(snapshotValue, 'gyro')),
  }

  const fallbackTimestamp = Date.now()
  if (raw.temperature.length === 0) {
    const value = getSensorNumber(snapshotValue, sensors, 'temperature')
    if (value !== null) raw.temperature.push({ timestamp: fallbackTimestamp, value })
  }
  if (raw.ph.length === 0) {
    const value = getSensorNumber(snapshotValue, sensors, 'ph')
    if (value !== null) raw.ph.push({ timestamp: fallbackTimestamp, value })
  }
  if (raw.turbidity.length === 0) {
    const value = getSensorNumber(snapshotValue, sensors, 'turbidity')
    if (value !== null) raw.turbidity.push({ timestamp: fallbackTimestamp, value })
  }
  if (raw.light.length === 0) {
    const value = getSensorNumber(snapshotValue, sensors, 'light', 'light_lux')
    if (value !== null) raw.light.push({ timestamp: fallbackTimestamp, value })
  }
  if (raw.gyro.length === 0) {
    const x = getSensorNumber(snapshotValue, sensors, 'gyro_x')
    const y = getSensorNumber(snapshotValue, sensors, 'gyro_y')
    const z = getSensorNumber(snapshotValue, sensors, 'gyro_z')
    if (x !== null || y !== null || z !== null) {
      raw.gyro.push({ timestamp: fallbackTimestamp, x: x ?? 0, y: y ?? 0, z: z ?? 0 })
    }
  }

  const environmentalReadings = mergeEnvironmentalReadings(raw)
  const waterQualityAndBleachingRisk = buildRisk(environmentalReadings)
  const deviceStability = buildDeviceStability(raw.gyro)
  const alerts = buildAlerts(environmentalReadings, raw.gyro)
  const dailySummary = buildDailySummary(environmentalReadings)
  const forecast = buildForecast(environmentalReadings)
  const lastTimestamp = environmentalReadings.at(-1)?.timestamp ?? raw.gyro.at(-1)?.timestamp ?? 0
  const deviceHealth = deriveDeviceHealth(snapshotValue)

  return {
    raw,
    silver: {
      environmentalReadings,
    },
    gold: {
      waterQualityAndBleachingRisk,
      alerts,
      dailySummary,
      deviceStability,
      forecast,
    },
    deviceStatus: deriveDeviceStatus(snapshotValue, lastTimestamp),
    deviceHealth,
  }
}

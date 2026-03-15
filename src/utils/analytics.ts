import type { DashboardData, EnvironmentalReading, KpiCardData, TrendDirection } from '../types/dashboard'
import { clamp } from './format'

const emptyReading: EnvironmentalReading = {
  timestamp: 0,
  temperature: 0,
  ph: 0,
  turbidity: 0,
  light: 0,
}

const trendDirection = (values: number[]): TrendDirection => {
  if (values.length < 2) return 'steady'
  const first = values[0]
  const last = values.at(-1) ?? first
  const delta = last - first

  if (Math.abs(delta) < 0.05) return 'steady'
  return delta > 0 ? 'up' : 'down'
}

const average = (nums: number[]): number => {
  if (!nums.length) return 0
  return nums.reduce((sum, item) => sum + item, 0) / nums.length
}

export const computeWaterQualityIndex = (reading: EnvironmentalReading): number => {
  const tempScore = clamp(100 - Math.abs(27 - reading.temperature) * 17, 0, 100)
  const phScore = clamp(100 - Math.abs(8 - reading.ph) * 45, 0, 100)
  const turbidityScore = clamp(100 - reading.turbidity * 8, 0, 100)
  const lightScore = clamp(100 - Math.abs(700 - reading.light) / 10, 0, 100)

  return Number(((tempScore + phScore + turbidityScore + lightScore) / 4).toFixed(2))
}

export const latestReading = (data: DashboardData): EnvironmentalReading => {
  const readings = data.silver.environmentalReadings
  return readings.at(-1) ?? readings[0] ?? emptyReading
}

export const buildOverviewCards = (data: DashboardData): KpiCardData[] => {
  const readings = data.silver.environmentalReadings
  const latest = latestReading(data)

  const lastTemp = readings.slice(-12).map((r) => r.temperature)
  const lastPh = readings.slice(-12).map((r) => r.ph)
  const lastTurbidity = readings.slice(-12).map((r) => r.turbidity)
  const lastLight = readings.slice(-12).map((r) => r.light)
  const lastStability = data.gold.deviceStability.slice(-12).map((r) => r.stabilityScore)

  const stabilityValue = data.gold.deviceStability.at(-1)?.stabilityScore ?? 0

  return [
    {
      title: 'Temperature',
      value: `${latest.temperature.toFixed(2)} C`,
      status: latest.temperature > 29 ? 'Warning' : 'Normal',
      trend: trendDirection(lastTemp),
      color: 'temperature',
    },
    {
      title: 'pH Level',
      value: `${latest.ph.toFixed(2)}`,
      status: latest.ph > 8.4 || latest.ph < 7.6 ? 'Attention' : 'Balanced',
      trend: trendDirection(lastPh),
      color: 'ph',
    },
    {
      title: 'Turbidity',
      value: `${latest.turbidity.toFixed(2)} NTU`,
      status: latest.turbidity > 8 ? 'Risk' : 'Normal',
      trend: trendDirection(lastTurbidity),
      color: 'turbidity',
    },
    {
      title: 'Light',
      value: `${latest.light.toFixed(0)} lux`,
      status: latest.light < 300 ? 'Low' : 'Normal',
      trend: trendDirection(lastLight),
      color: 'light',
    },
    {
      title: 'Buoy Stability',
      value: `${stabilityValue.toFixed(1)} / 100`,
      status: stabilityValue < 60 ? 'Unstable' : 'Stable',
      trend: trendDirection(lastStability),
      color: 'gyro',
    },
  ]
}

export const computeCorrelations = (readings: EnvironmentalReading[]): number[][] => {
  const matrix = [
    readings.map((r) => r.temperature),
    readings.map((r) => r.ph),
    readings.map((r) => r.turbidity),
    readings.map((r) => r.light),
  ]

  const corr = (x: number[], y: number[]): number => {
    const mx = average(x)
    const my = average(y)
    let numerator = 0
    let sx = 0
    let sy = 0

    for (let i = 0; i < x.length; i += 1) {
      const dx = x[i] - mx
      const dy = y[i] - my
      numerator += dx * dy
      sx += dx * dx
      sy += dy * dy
    }

    const denom = Math.sqrt(sx * sy)
    if (!denom) return 0
    return Number((numerator / denom).toFixed(2))
  }

  return matrix.map((row) => matrix.map((col) => corr(row, col)))
}

export const latestRisk = (data: DashboardData): { score: number; level: 'low' | 'moderate' | 'high' } => {
  const risk = data.gold.waterQualityAndBleachingRisk.at(-1)
  return {
    score: risk?.riskScore ?? 0,
    level: risk?.bleachingRisk ?? 'low',
  }
}

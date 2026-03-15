import type { DashboardData } from '../types/dashboard'

export interface DashboardMetadata {
  loading: boolean
  usingMockData: boolean
  error: string | null
  lastTimestamp: number | null
  hasData: boolean
}

export interface DashboardPageProps {
  data: DashboardData
  metadata: DashboardMetadata
}

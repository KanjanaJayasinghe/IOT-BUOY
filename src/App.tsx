import { Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from './layout/DashboardLayout'
import { useRealtimeDashboardData } from './hooks/useRealtimeDashboardData'
import { OverviewPage } from './pages/OverviewPage'
import { RealtimePage } from './pages/RealtimePage'
import { DeviceHealthPage } from './pages/DeviceHealthPage'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { ForecastingPage } from './pages/ForecastingPage'
import { HistoricalPage } from './pages/HistoricalPage'
import { AlertsPage } from './pages/AlertsPage'

function App() {
  const { data, metadata } = useRealtimeDashboardData()

  return (
    <Routes>
      <Route element={<DashboardLayout metadata={metadata} />}>
        <Route path="/" element={<OverviewPage data={data} metadata={metadata} />} />
        <Route path="/realtime" element={<RealtimePage data={data} metadata={metadata} />} />
        <Route path="/health" element={<DeviceHealthPage data={data} metadata={metadata} />} />
        <Route path="/analytics" element={<AnalyticsPage data={data} metadata={metadata} />} />
        <Route path="/forecasting" element={<ForecastingPage data={data} metadata={metadata} />} />
        <Route path="/historical" element={<HistoricalPage data={data} metadata={metadata} />} />
        <Route path="/alerts" element={<AlertsPage data={data} metadata={metadata} />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App

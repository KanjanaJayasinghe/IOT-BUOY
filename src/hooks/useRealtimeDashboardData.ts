import { onValue, ref } from 'firebase/database'
import { useEffect, useMemo, useState } from 'react'
import { emptyDashboardData } from '../data/emptyData'
import { transformFirebaseSnapshot } from '../data/firebaseTransform'
import { realtimeDb } from '../lib/firebase'
import type { DashboardData } from '../types/dashboard'

export const useRealtimeDashboardData = () => {
  const [data, setData] = useState<DashboardData>(emptyDashboardData)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!realtimeDb) {
      setError('Firebase database is not available.')
      setLoading(false)
      return
    }

    const rootRef = ref(realtimeDb)

    const unsubscribe = onValue(
      rootRef,
      (snapshot) => {
        const value = snapshot.val() as unknown
        if (!value) {
          setData(emptyDashboardData)
          setError('Connected to Firebase, but no sensor data was found.')
          setLoading(false)
          return
        }

        setData(transformFirebaseSnapshot(value))
        setError(null)
        setLoading(false)
      },
      (reason) => {
        setError(reason.message)
        setData(emptyDashboardData)
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [])

  const metadata = useMemo(
    () => ({
      loading,
      usingMockData: false,
      error,
      lastTimestamp: data.silver.environmentalReadings.at(-1)?.timestamp ?? null,
      hasData:
        data.silver.environmentalReadings.length > 0 ||
        data.raw.temperature.length > 0 ||
        data.raw.ph.length > 0 ||
        data.raw.turbidity.length > 0 ||
        data.raw.light.length > 0 ||
        data.raw.gyro.length > 0,
    }),
    [data, error, loading],
  )

  return { data, metadata }
}

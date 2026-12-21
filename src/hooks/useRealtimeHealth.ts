import { useCallback, useEffect, useRef, useState } from 'react'
import { checkBackendHealth, type BackendHealthResult } from '../lib/cvClient'

export interface RealtimeHealthState extends BackendHealthResult {
  isChecking: boolean
  lastChecked?: Date
}

export function useRealtimeHealth(pollIntervalMs = 20000) {
  const [health, setHealth] = useState<RealtimeHealthState>({
    online: typeof window !== 'undefined' ? window.navigator.onLine : true,
    cloudConnected: false,
    modelReady: false,
    source: 'local',
    isChecking: true,
  })

  const inFlightRef = useRef(false)
  const generation = useRef(0)
  const retryAfter = useRef(0)
  const failures = useRef(0)

  const checkNow = useCallback(async () => {
    if (inFlightRef.current) return
    const request = ++generation.current
    inFlightRef.current = true
    setHealth((prev) => ({ ...prev, isChecking: true }))

    try {
      const res = await checkBackendHealth()
      if (request !== generation.current) return
      failures.current = res.cloudConnected ? 0 : Math.min(failures.current + 1, 4)
      retryAfter.current = res.cloudConnected ? 0 : Date.now() + pollIntervalMs * 2 ** failures.current
      setHealth({
        ...res,
        isChecking: false,
        lastChecked: new Date(),
      })
    } catch {
      if (request !== generation.current) return
      setHealth((prev) => ({
        ...prev,
        isChecking: false,
        cloudConnected: false,
        modelReady: false,
        source: 'offline',
        lastChecked: new Date(),
      }))
    } finally {
      if (request === generation.current) inFlightRef.current = false
    }
  }, [pollIntervalMs])

  useEffect(() => {
    const timerId = setTimeout(() => {
      void checkNow()
    }, 0)

    const intervalId = setInterval(() => {
      if (navigator.onLine && document.visibilityState === 'visible' && Date.now() >= retryAfter.current) {
        void checkNow()
      }
    }, pollIntervalMs)

    const handleOnline = () => void checkNow()
    const invalidate = () => {
      generation.current++
      inFlightRef.current = false
    }
    const handleOffline = () => {
      invalidate()
      setHealth((prev) => ({
        ...prev,
        online: false,
        cloudConnected: false,
        modelReady: false,
        source: 'offline',
        isChecking: false,
      }))
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkNow()
      }
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      invalidate()
      clearTimeout(timerId)
      clearInterval(intervalId)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [checkNow, pollIntervalMs])

  return { health, checkNow }
}

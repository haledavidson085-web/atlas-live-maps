import { useEffect, useRef, useState } from 'react'

import { bearingBetween, distanceBetween } from '@/lib/navigation'
import type { LivePoint } from '@/types/navigation'

type LocationStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unavailable'

const DEFAULT_POSITION: LivePoint = {
  latitude: -1.2864,
  longitude: 36.8172,
  altitude: 1_795,
  accuracy: 0,
  speed: 0,
  heading: 32,
  timestamp: Date.now(),
}

export function useLiveLocation(enabled: boolean) {
  const [point, setPoint] = useState<LivePoint>(DEFAULT_POSITION)
  const [points, setPoints] = useState<LivePoint[]>([])
  const [status, setStatus] = useState<LocationStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const previousRef = useRef<LivePoint | null>(null)
  const isSupported = 'geolocation' in navigator

  useEffect(() => {
    if (!enabled || !isSupported) return
    const watchId = navigator.geolocation.watchPosition(
      ({ coords, timestamp }) => {
        const previous = previousRef.current
        const position: [number, number] = [coords.latitude, coords.longitude]
        const previousPosition: [number, number] | null = previous
          ? [previous.latitude, previous.longitude]
          : null
        const elapsedSeconds = previous
          ? Math.max((timestamp - previous.timestamp) / 1000, 1)
          : 1
        const calculatedSpeed = previousPosition
          ? distanceBetween(previousPosition, position) / elapsedSeconds
          : 0
        const nextPoint: LivePoint = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          altitude: coords.altitude,
          accuracy: coords.accuracy,
          speed: Math.max(0, coords.speed ?? calculatedSpeed),
          heading:
            coords.heading ??
            (previousPosition ? bearingBetween(previousPosition, position) : previous?.heading ?? 0),
          timestamp,
        }

        previousRef.current = nextPoint
        setPoint(nextPoint)
        setPoints((current) => [...current.slice(-499), nextPoint])
        setStatus('active')
      },
      (locationError) => {
        setStatus(locationError.code === locationError.PERMISSION_DENIED ? 'denied' : 'unavailable')
        setError(
          locationError.code === locationError.PERMISSION_DENIED
            ? 'Location permission was denied. Enable it in browser settings to use live telemetry.'
            : 'Your location could not be determined. Check GPS or network settings.',
        )
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1_000,
        timeout: 15_000,
      },
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [enabled, isSupported])

  const clearTrack = () => setPoints([])

  return {
    point,
    points,
    status:
      !enabled
        ? 'idle'
        : !isSupported
          ? 'unavailable'
          : status === 'idle'
            ? 'requesting'
            : status,
    error:
      !isSupported
        ? 'Live location is not supported by this browser.'
        : error,
    isLive: status === 'active',
    clearTrack,
  }
}

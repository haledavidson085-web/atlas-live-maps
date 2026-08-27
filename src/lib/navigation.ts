import type { LatLngTuple, LivePoint, SavedTrip } from '@/types/navigation'

const STORAGE_KEY = 'atlas-navigation-history-v1'

export function distanceBetween(a: LatLngTuple, b: LatLngTuple) {
  const toRadians = (value: number) => (value * Math.PI) / 180
  const earthRadius = 6_371_000
  const deltaLat = toRadians(b[0] - a[0])
  const deltaLng = toRadians(b[1] - a[1])
  const latA = toRadians(a[0])
  const latB = toRadians(b[0])
  const value =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(latA) * Math.cos(latB) * Math.sin(deltaLng / 2) ** 2

  return earthRadius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value))
}

export function bearingBetween(a: LatLngTuple, b: LatLngTuple) {
  const toRadians = (value: number) => (value * Math.PI) / 180
  const toDegrees = (value: number) => (value * 180) / Math.PI
  const latA = toRadians(a[0])
  const latB = toRadians(b[0])
  const deltaLng = toRadians(b[1] - a[1])
  const y = Math.sin(deltaLng) * Math.cos(latB)
  const x =
    Math.cos(latA) * Math.sin(latB) -
    Math.sin(latA) * Math.cos(latB) * Math.cos(deltaLng)

  return (toDegrees(Math.atan2(y, x)) + 360) % 360
}

export function getRouteStats(points: LivePoint[]) {
  let distanceMeters = 0
  let altitudeGainMeters = 0
  let maxSpeedKmh = 0

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1]
    const current = points[index]
    distanceMeters += distanceBetween(
      [previous.latitude, previous.longitude],
      [current.latitude, current.longitude],
    )

    if (
      previous.altitude !== null &&
      current.altitude !== null &&
      current.altitude > previous.altitude
    ) {
      altitudeGainMeters += current.altitude - previous.altitude
    }
  }

  for (const point of points) {
    maxSpeedKmh = Math.max(maxSpeedKmh, point.speed * 3.6)
  }

  const elapsedHours =
    points.length > 1
      ? (points[points.length - 1].timestamp - points[0].timestamp) / 3_600_000
      : 0

  return {
    distanceMeters,
    altitudeGainMeters,
    maxSpeedKmh,
    averageSpeedKmh: elapsedHours > 0 ? distanceMeters / 1000 / elapsedHours : 0,
  }
}

export function loadTrips(): SavedTrip[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored) as unknown
    return Array.isArray(parsed) ? (parsed as SavedTrip[]) : []
  } catch {
    return []
  }
}

export function saveTrips(trips: SavedTrip[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trips.slice(0, 20)))
}

export function formatDistance(meters: number) {
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toFixed(meters >= 10_000 ? 0 : 1)} km`
}

export function formatDuration(seconds: number) {
  const minutes = Math.max(1, Math.round(seconds / 60))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return remainder ? `${hours} hr ${remainder} min` : `${hours} hr`
}

export function compassPoint(heading: number) {
  const points = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return points[Math.round(heading / 45) % 8]
}

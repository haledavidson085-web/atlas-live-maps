export type LatLngTuple = [number, number]

export type LivePoint = {
  latitude: number
  longitude: number
  altitude: number | null
  accuracy: number
  speed: number
  heading: number
  timestamp: number
}

export type Destination = {
  name: string
  subtitle?: string
  position: LatLngTuple
}

export type RouteSummary = {
  distanceMeters: number
  durationSeconds: number
  coordinates: LatLngTuple[]
  instruction: string
}

export type SavedTrip = {
  id: string
  title: string
  destination: Destination
  startedAt: number
  endedAt: number
  distanceMeters: number
  routeDistanceMeters: number
  averageSpeedKmh: number
  maxSpeedKmh: number
  altitudeGainMeters: number
  points: LivePoint[]
}

export type MapStyle = 'road' | 'terrain' | 'night'

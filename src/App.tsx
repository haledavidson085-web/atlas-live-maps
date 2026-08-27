import { lazy, Suspense, useCallback, useEffect, useState } from 'react'

import { AppHeader } from '@/components/app-header'
import { NavigationPanel } from '@/components/navigation/navigation-panel'
import { TelemetryBar } from '@/components/navigation/telemetry-bar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useLiveLocation } from '@/hooks/use-live-location'
import {
  distanceBetween,
  getRouteStats,
  loadTrips,
  saveTrips,
} from '@/lib/navigation'
import type {
  Destination,
  LatLngTuple,
  RouteSummary,
  SavedTrip,
} from '@/types/navigation'

const MapView = lazy(() =>
  import('@/components/map/map-view').then((module) => ({
    default: module.MapView,
  })),
)

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type NominatimResult = {
  display_name: string
  lat: string
  lon: string
  name?: string
}

type OsrmResponse = {
  routes?: Array<{
    distance: number
    duration: number
    geometry: { coordinates: [number, number][] }
    legs?: Array<{
      steps?: Array<{
        maneuver?: { type?: string }
        name?: string
      }>
    }>
  }>
}

function fallbackRoute(
  start: LatLngTuple,
  destination: Destination,
): RouteSummary {
  const distanceMeters = distanceBetween(start, destination.position)
  return {
    distanceMeters,
    durationSeconds: Math.max(60, distanceMeters / 9.7),
    coordinates: [start, destination.position],
    instruction: 'Continue toward your destination',
  }
}

function getInstruction(response: OsrmResponse) {
  const step = response.routes?.[0]?.legs?.[0]?.steps?.find(
    (candidate) => candidate.name,
  )
  if (!step) return 'Follow the highlighted route'
  const action = step.maneuver?.type?.replaceAll('_', ' ') ?? 'Continue'
  return `${action.charAt(0).toUpperCase() + action.slice(1)} on ${step.name}`
}

export default function App() {
  const [locationEnabled, setLocationEnabled] = useState(false)
  const { point, points, status, error: locationError, isLive, clearTrack } =
    useLiveLocation(locationEnabled)
  const [destination, setDestination] = useState<Destination | null>(null)
  const [route, setRoute] = useState<RouteSummary | null>(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [navigationActive, setNavigationActive] = useState(false)
  const [tripStartedAt, setTripStartedAt] = useState<number | null>(null)
  const [trips, setTrips] = useState<SavedTrip[]>(loadTrips)
  const [replayedTrack, setReplayedTrack] = useState<LatLngTuple[]>([])
  const [followLocation, setFollowLocation] = useState(false)
  const [focusRequest, setFocusRequest] = useState(0)
  const [online, setOnline] = useState(navigator.onLine)
  const [installPrompt, setInstallPrompt] =
    useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    saveTrips(trips)
  }, [trips])

  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
    }
  }, [])

  const calculateRoute = useCallback(
    async (nextDestination: Destination) => {
      const start: LatLngTuple = [point.latitude, point.longitude]
      setRouteLoading(true)
      setSearchError(null)
      setReplayedTrack([])

      try {
        const coordinates = `${start[1]},${start[0]};${nextDestination.position[1]},${nextDestination.position[0]}`
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=true`,
        )
        if (!response.ok) throw new Error('Route service unavailable')
        const data = (await response.json()) as OsrmResponse
        const bestRoute = data.routes?.[0]
        if (!bestRoute) throw new Error('No route found')

        setRoute({
          distanceMeters: bestRoute.distance,
          durationSeconds: bestRoute.duration,
          coordinates: bestRoute.geometry.coordinates.map(
            ([longitude, latitude]) => [latitude, longitude],
          ),
          instruction: getInstruction(data),
        })
      } catch {
        setRoute(fallbackRoute(start, nextDestination))
        if (!navigator.onLine) {
          setSearchError(
            'Offline preview: a direct route is shown until map services reconnect.',
          )
        }
      } finally {
        setRouteLoading(false)
      }
    },
    [point.latitude, point.longitude],
  )

  const chooseDestination = useCallback(
    (nextDestination: Destination) => {
      setDestination(nextDestination)
      void calculateRoute(nextDestination)
    },
    [calculateRoute],
  )

  const searchDestination = async (query: string) => {
    setRouteLoading(true)
    setSearchError(null)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`,
        { headers: { 'Accept-Language': navigator.language } },
      )
      if (!response.ok) throw new Error('Search service unavailable')
      const results = (await response.json()) as NominatimResult[]
      const result = results[0]
      if (!result) {
        setSearchError('No matching place was found. Try a more specific search.')
        setRouteLoading(false)
        return
      }

      chooseDestination({
        name: result.name || result.display_name.split(',')[0],
        subtitle: result.display_name.split(',').slice(1, 3).join(',').trim(),
        position: [Number(result.lat), Number(result.lon)],
      })
    } catch {
      setSearchError(
        navigator.onLine
          ? 'Place search is temporarily unavailable. You can still drop a pin on the map.'
          : 'Search needs a connection. Drop a pin or use one of the saved nearby places.',
      )
      setRouteLoading(false)
    }
  }

  const clearRoute = () => {
    setDestination(null)
    setRoute(null)
    setSearchError(null)
    setReplayedTrack([])
    setNavigationActive(false)
    setFollowLocation(false)
  }

  const startNavigation = () => {
    if (!destination || !route) return
    clearTrack()
    setLocationEnabled(true)
    setNavigationActive(true)
    setTripStartedAt(Date.now())
    setFollowLocation(true)
  }

  const stopNavigation = () => {
    if (!destination || !route || !tripStartedAt) return
    const endedAt = Date.now()
    const recordedPoints = points.length
      ? points
      : [{ ...point, timestamp: tripStartedAt }, { ...point, timestamp: endedAt }]
    const stats = getRouteStats(recordedPoints)
    const savedTrip: SavedTrip = {
      id: crypto.randomUUID(),
      title: destination.name,
      destination,
      startedAt: tripStartedAt,
      endedAt,
      distanceMeters: stats.distanceMeters,
      routeDistanceMeters: route.distanceMeters,
      averageSpeedKmh: stats.averageSpeedKmh,
      maxSpeedKmh: stats.maxSpeedKmh,
      altitudeGainMeters: stats.altitudeGainMeters,
      points: recordedPoints,
    }

    setTrips((current) => [savedTrip, ...current])
    setNavigationActive(false)
    setTripStartedAt(null)
    setFollowLocation(false)
  }

  const replayTrip = (trip: SavedTrip) => {
    const replayCoordinates = trip.points.map(
      (savedPoint): LatLngTuple => [
        savedPoint.latitude,
        savedPoint.longitude,
      ],
    )
    setDestination(trip.destination)
    setReplayedTrack(replayCoordinates)
    setRoute({
      distanceMeters: trip.routeDistanceMeters,
      durationSeconds: (trip.endedAt - trip.startedAt) / 1000,
      coordinates:
        replayCoordinates.length > 1
          ? replayCoordinates
          : [
              [point.latitude, point.longitude],
              trip.destination.position,
            ],
      instruction: 'Recorded trip replay',
    })
  }

  const installApp = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  const trackCoordinates = navigationActive
    ? points.map(
        (livePoint): LatLngTuple => [
          livePoint.latitude,
          livePoint.longitude,
        ],
      )
    : replayedTrack

  return (
    <TooltipProvider>
      <main className="relative h-[100dvh] min-h-[520px] w-full overflow-hidden bg-slate-100">
        <Suspense
          fallback={
            <div className="flex size-full items-center justify-center bg-slate-200">
              <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-medium text-slate-600 shadow-lg">
                <span className="size-4 animate-spin rounded-full border-2 border-blue-100 border-t-blue-600" />
                Loading map…
              </div>
            </div>
          }
        >
          <MapView
            currentPoint={point}
            destination={destination}
            focusRequest={focusRequest}
            followLocation={followLocation}
            onMapClick={(position) =>
              chooseDestination({
                name: 'Dropped pin',
                subtitle: `${position[0].toFixed(5)}, ${position[1].toFixed(5)}`,
                position,
              })
            }
            routeCoordinates={route?.coordinates ?? []}
            trackCoordinates={trackCoordinates}
          />
        </Suspense>

        <AppHeader
          canInstall={Boolean(installPrompt)}
          onClearTrips={() => setTrips([])}
          onDeleteTrip={(id) =>
            setTrips((current) => current.filter((trip) => trip.id !== id))
          }
          onInstall={installApp}
          onReplayTrip={replayTrip}
          online={online}
          trips={trips}
        />

        <NavigationPanel
          destination={destination}
          locationError={locationError}
          locationStatus={status}
          navigationActive={navigationActive}
          onChooseDestination={chooseDestination}
          onClearRoute={clearRoute}
          onEnableLocation={() => setLocationEnabled(true)}
          onSearch={searchDestination}
          onStartNavigation={startNavigation}
          onStopNavigation={stopNavigation}
          route={route}
          routeLoading={routeLoading}
          searchError={searchError}
        />

        <TelemetryBar
          followLocation={followLocation}
          isLive={isLive}
          onFocusLocation={() => setFocusRequest((request) => request + 1)}
          onToggleFollow={() => setFollowLocation((following) => !following)}
          online={online}
          point={point}
        />
      </main>
    </TooltipProvider>
  )
}

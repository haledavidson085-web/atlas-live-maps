import { useEffect, useMemo, useState } from 'react'
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import { divIcon, latLngBounds } from 'leaflet'
import {
  ArrowsPointingOutIcon,
  GlobeAltIcon,
  MapIcon,
  MinusIcon,
  PlusIcon,
  SignalIcon,
} from '@heroicons/react/24/outline'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type {
  Destination,
  LatLngTuple,
  LivePoint,
  MapStyle,
} from '@/types/navigation'

const TILE_LAYERS: Record<
  MapStyle,
  { label: string; url: string; attribution: string }
> = {
  road: {
    label: 'Road',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  terrain: {
    label: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: 'Map data &copy; OpenStreetMap, SRTM | Map style &copy; OpenTopoMap',
  },
  night: {
    label: 'Night',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  },
}

type MapViewProps = {
  currentPoint: LivePoint
  destination: Destination | null
  routeCoordinates: LatLngTuple[]
  trackCoordinates: LatLngTuple[]
  followLocation: boolean
  focusRequest: number
  onMapClick: (position: LatLngTuple) => void
}

type MapControllerProps = Pick<
  MapViewProps,
  'currentPoint' | 'routeCoordinates' | 'followLocation' | 'focusRequest'
>

function MapController({
  currentPoint,
  routeCoordinates,
  followLocation,
  focusRequest,
}: MapControllerProps) {
  const map = useMap()

  useEffect(() => {
    if (routeCoordinates.length > 1) {
      map.fitBounds(latLngBounds(routeCoordinates), {
        paddingTopLeft: [420, 110],
        paddingBottomRight: [80, 130],
        maxZoom: 16,
      })
    }
  }, [map, routeCoordinates])

  useEffect(() => {
    if (followLocation || focusRequest > 0) {
      map.flyTo([currentPoint.latitude, currentPoint.longitude], Math.max(map.getZoom(), 16), {
        duration: 0.65,
      })
    }
  }, [
    currentPoint.latitude,
    currentPoint.longitude,
    focusRequest,
    followLocation,
    map,
  ])

  return null
}

function MapClickHandler({
  onMapClick,
}: {
  onMapClick: (position: LatLngTuple) => void
}) {
  useMapEvents({
    click(event) {
      onMapClick([event.latlng.lat, event.latlng.lng])
    },
  })

  return null
}

function ZoomControls() {
  const map = useMap()

  return (
    <div className="absolute bottom-28 right-4 z-[500] flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_10px_35px_rgba(15,23,42,0.18)]">
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              aria-label="Zoom in"
              className="size-11 rounded-none border-0 bg-white text-slate-700 hover:bg-slate-50"
              onClick={() => map.zoomIn()}
              size="icon"
              variant="outline"
            />
          }
        >
          <PlusIcon />
        </TooltipTrigger>
        <TooltipContent side="left">Zoom in</TooltipContent>
      </Tooltip>
      <span className="h-px bg-slate-200" />
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              aria-label="Zoom out"
              className="size-11 rounded-none border-0 bg-white text-slate-700 hover:bg-slate-50"
              onClick={() => map.zoomOut()}
              size="icon"
              variant="outline"
            />
          }
        >
          <MinusIcon />
        </TooltipTrigger>
        <TooltipContent side="left">Zoom out</TooltipContent>
      </Tooltip>
    </div>
  )
}

export function MapView({
  currentPoint,
  destination,
  routeCoordinates,
  trackCoordinates,
  followLocation,
  focusRequest,
  onMapClick,
}: MapViewProps) {
  const [mapStyle, setMapStyle] = useState<MapStyle>('road')
  const [layersOpen, setLayersOpen] = useState(false)
  const tile = TILE_LAYERS[mapStyle]
  const currentPosition: LatLngTuple = [
    currentPoint.latitude,
    currentPoint.longitude,
  ]
  const locationIcon = useMemo(
    () =>
      divIcon({
        className: 'atlas-marker-shell',
        html: `<div class="atlas-location-marker"><span style="transform:rotate(${currentPoint.heading}deg)"></span></div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      }),
    [currentPoint.heading],
  )
  const destinationIcon = useMemo(
    () =>
      divIcon({
        className: 'atlas-marker-shell',
        html: '<div class="atlas-destination-marker"><span></span></div>',
        iconSize: [34, 44],
        iconAnchor: [17, 42],
      }),
    [],
  )

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else {
      await document.documentElement.requestFullscreen()
    }
  }

  return (
    <div className="relative size-full overflow-hidden bg-[#e8ecef]">
      <MapContainer
        center={currentPosition}
        className="size-full"
        doubleClickZoom
        minZoom={3}
        preferCanvas
        scrollWheelZoom
        zoom={14}
        zoomControl={false}
      >
        <TileLayer
          key={mapStyle}
          attribution={tile.attribution}
          maxZoom={mapStyle === 'terrain' ? 17 : 19}
          url={tile.url}
        />
        <MapController
          currentPoint={currentPoint}
          focusRequest={focusRequest}
          followLocation={followLocation}
          routeCoordinates={routeCoordinates}
        />
        <MapClickHandler onMapClick={onMapClick} />
        <Circle
          center={currentPosition}
          pathOptions={{
            color: '#2563eb',
            fillColor: '#3b82f6',
            fillOpacity: 0.08,
            opacity: 0.18,
            weight: 1,
          }}
          radius={Math.max(currentPoint.accuracy, 18)}
        />
        {routeCoordinates.length > 1 ? (
          <>
            <Polyline
              pathOptions={{
                color: '#ffffff',
                opacity: 0.92,
                weight: 9,
              }}
              positions={routeCoordinates}
            />
            <Polyline
              pathOptions={{
                color: '#2878f0',
                lineCap: 'round',
                lineJoin: 'round',
                weight: 6,
              }}
              positions={routeCoordinates}
            />
          </>
        ) : null}
        {trackCoordinates.length > 1 ? (
          <Polyline
            pathOptions={{
              color: '#10b981',
              dashArray: '4 8',
              opacity: 0.9,
              weight: 4,
            }}
            positions={trackCoordinates}
          />
        ) : null}
        <Marker
          alt="Current location"
          icon={locationIcon}
          position={currentPosition}
          title="Current location"
        />
        {destination ? (
          <Marker
            alt={`Destination: ${destination.name}`}
            icon={destinationIcon}
            position={destination.position}
            title={`Destination: ${destination.name}`}
          />
        ) : null}
        <ZoomControls />
      </MapContainer>

      <div className="absolute bottom-6 right-4 z-[500] flex items-end gap-2">
        {layersOpen ? (
          <div className="mb-12 flex gap-2 rounded-2xl border border-white/80 bg-white/95 p-2 shadow-[0_14px_40px_rgba(15,23,42,0.18)] backdrop-blur">
            {(Object.keys(TILE_LAYERS) as MapStyle[]).map((style) => {
              const Icon = style === 'terrain' ? GlobeAltIcon : style === 'night' ? SignalIcon : MapIcon
              return (
                <button
                  key={style}
                  className={cn(
                    'flex w-20 flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-medium transition',
                    mapStyle === style
                      ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                      : 'text-slate-600 hover:bg-slate-50',
                  )}
                  onClick={() => {
                    setMapStyle(style)
                    setLayersOpen(false)
                  }}
                  type="button"
                >
                  <Icon className="size-5" />
                  {TILE_LAYERS[style].label}
                </button>
              )
            })}
          </div>
        ) : null}
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-expanded={layersOpen}
                aria-label="Change map style"
                className="size-12 rounded-2xl border-white/70 bg-white text-slate-700 shadow-[0_10px_35px_rgba(15,23,42,0.18)] hover:bg-slate-50"
                onClick={() => setLayersOpen((open) => !open)}
                size="icon"
                variant="outline"
              />
            }
          >
            <MapIcon className="size-5" />
          </TooltipTrigger>
          <TooltipContent side="top">Map layers</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-label="Toggle fullscreen"
                className="size-12 rounded-2xl border-white/70 bg-white text-slate-700 shadow-[0_10px_35px_rgba(15,23,42,0.18)] hover:bg-slate-50"
                onClick={toggleFullscreen}
                size="icon"
                variant="outline"
              />
            }
          >
            <ArrowsPointingOutIcon className="size-5" />
          </TooltipTrigger>
          <TooltipContent side="top">Fullscreen</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

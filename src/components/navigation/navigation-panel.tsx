import { useState, type FormEvent } from 'react'
import {
  ArrowRightIcon,
  BuildingOffice2Icon,
  ClockIcon,
  MapIcon,
  MapPinIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { formatDistance, formatDuration } from '@/lib/navigation'
import type { Destination, RouteSummary } from '@/types/navigation'

const QUICK_DESTINATIONS: Destination[] = [
  {
    name: 'Uhuru Park',
    subtitle: 'Nairobi CBD',
    position: [-1.2907, 36.8156],
  },
  {
    name: 'Westlands',
    subtitle: 'Waiyaki Way',
    position: [-1.2674, 36.8108],
  },
  {
    name: 'JKIA Airport',
    subtitle: 'Embakasi',
    position: [-1.3192, 36.9278],
  },
]

type NavigationPanelProps = {
  destination: Destination | null
  route: RouteSummary | null
  routeLoading: boolean
  searchError: string | null
  navigationActive: boolean
  locationStatus: string
  locationError: string | null
  onSearch: (query: string) => void
  onChooseDestination: (destination: Destination) => void
  onStartNavigation: () => void
  onStopNavigation: () => void
  onClearRoute: () => void
  onEnableLocation: () => void
}

export function NavigationPanel({
  destination,
  route,
  routeLoading,
  searchError,
  navigationActive,
  locationStatus,
  locationError,
  onSearch,
  onChooseDestination,
  onStartNavigation,
  onStopNavigation,
  onClearRoute,
  onEnableLocation,
}: NavigationPanelProps) {
  const [query, setQuery] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextQuery = query.trim()
    if (nextQuery) onSearch(nextQuery)
  }

  return (
    <aside className="absolute bottom-3 left-3 z-[600] flex max-h-[55vh] w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-[26px] border border-white/80 bg-white/96 shadow-[0_22px_70px_rgba(15,23,42,0.2)] backdrop-blur-xl md:bottom-auto md:left-5 md:top-24 md:max-h-[calc(100vh-7rem)] md:w-[390px]">
      <div className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
              Plan a route
            </p>
            <h1 className="mt-0.5 text-xl font-semibold tracking-[-0.025em] text-slate-950">
              Where are you going?
            </h1>
          </div>
          {destination ? (
            <Button
              aria-label="Clear route"
              className="rounded-xl text-slate-500"
              onClick={onClearRoute}
              size="icon"
              variant="ghost"
            >
              <XMarkIcon />
            </Button>
          ) : null}
        </div>

        <form className="relative" onSubmit={handleSubmit}>
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-5 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search destination"
            className="h-12 rounded-2xl border-slate-200 bg-slate-50 pl-11 pr-12 text-[15px] shadow-none focus:bg-white"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search places and addresses"
            value={query}
          />
          <Button
            aria-label="Search"
            className="absolute right-1.5 top-1.5 size-9 rounded-xl bg-blue-600 hover:bg-blue-700"
            disabled={routeLoading || !query.trim()}
            size="icon"
            type="submit"
          >
            {routeLoading ? (
              <span className="size-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
            ) : (
              <ArrowRightIcon />
            )}
          </Button>
        </form>

        {searchError ? (
          <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-700">
            {searchError}
          </p>
        ) : null}
      </div>

      <Separator />

      <div className="overflow-y-auto p-4 sm:p-5">
        {destination ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <MapPinIcon className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-[15px] font-semibold text-slate-950">
                    {destination.name}
                  </h2>
                  <Badge className="bg-emerald-50 text-emerald-700" variant="secondary">
                    Best route
                  </Badge>
                </div>
                <p className="mt-0.5 truncate text-sm text-slate-500">
                  {destination.subtitle ?? 'Dropped pin'}
                </p>
              </div>
            </div>

            {routeLoading ? (
              <div className="space-y-2">
                <div className="h-16 animate-pulse rounded-2xl bg-slate-100" />
                <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ) : route ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-blue-600 p-3 text-white">
                    <div className="flex items-center gap-1.5 text-xs text-blue-100">
                      <ClockIcon className="size-4" />
                      Estimated time
                    </div>
                    <p className="mt-1 text-xl font-semibold tracking-tight">
                      {formatDuration(route.durationSeconds)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-100 p-3 text-slate-900">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapIcon className="size-4" />
                      Trip distance
                    </div>
                    <p className="mt-1 text-xl font-semibold tracking-tight">
                      {formatDistance(route.distanceMeters)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-3 py-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <PaperAirplaneIcon className="size-4 -rotate-45" />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-slate-900">
                      {route.instruction}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Fastest route based on current roads
                    </p>
                  </div>
                </div>

                {navigationActive ? (
                  <Button
                    className="h-11 w-full rounded-2xl bg-slate-950 text-white hover:bg-slate-800"
                    onClick={onStopNavigation}
                  >
                    <span className="mr-1.5 size-2 animate-pulse rounded-full bg-emerald-400" />
                    End &amp; save trip
                  </Button>
                ) : (
                  <Button
                    className="h-11 w-full rounded-2xl bg-blue-600 text-white hover:bg-blue-700"
                    onClick={onStartNavigation}
                  >
                    <MapIcon className="mr-1 size-4" />
                    Start navigation
                  </Button>
                )}
              </>
            ) : null}
          </div>
        ) : (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">Nearby &amp; saved</p>
              <Badge className="bg-blue-50 text-blue-700" variant="secondary">
                <SparklesIcon />
                Quick picks
              </Badge>
            </div>
            <div className="space-y-1">
              {QUICK_DESTINATIONS.map((place, index) => (
                <button
                  key={place.name}
                  className="group flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition hover:bg-slate-50"
                  onClick={() => onChooseDestination(place)}
                  type="button"
                >
                  <div className="flex size-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 transition group-hover:bg-blue-50 group-hover:text-blue-600">
                    {index === 1 ? (
                      <BuildingOffice2Icon className="size-5" />
                    ) : (
                      <MapPinIcon className="size-5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {place.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{place.subtitle}</p>
                  </div>
                  <ArrowRightIcon className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500" />
                </button>
              ))}
            </div>
            <p className="mt-3 text-center text-xs text-slate-400">
              Tip: click anywhere on the map to drop a destination pin.
            </p>
          </div>
        )}

        {locationStatus !== 'active' ? (
          <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-3">
            <p className="text-xs font-medium text-blue-950">Turn on live navigation</p>
            <p className="mt-1 text-xs leading-relaxed text-blue-700/80">
              {locationError ??
                'Enable precise location for live speed, heading, altitude and route recording.'}
            </p>
            <Button
              className="mt-2 h-8 rounded-xl bg-white text-blue-700 shadow-sm hover:bg-blue-50"
              onClick={onEnableLocation}
              size="sm"
              variant="outline"
            >
              <MapPinIcon />
              {locationStatus === 'requesting' ? 'Requesting…' : 'Enable location'}
            </Button>
          </div>
        ) : null}
      </div>
    </aside>
  )
}

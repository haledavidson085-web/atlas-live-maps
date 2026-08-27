import {
  ArrowDownTrayIcon,
  BookmarkSquareIcon,
  ChevronRightIcon,
  ClockIcon,
  MapIcon,
  TrashIcon,
} from '@heroicons/react/24/outline'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { formatDistance, formatDuration } from '@/lib/navigation'
import type { SavedTrip } from '@/types/navigation'

type TripHistoryProps = {
  trips: SavedTrip[]
  onDelete: (id: string) => void
  onClear: () => void
  onReplay: (trip: SavedTrip) => void
}

function exportTrips(trips: SavedTrip[]) {
  const data = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'Atlas Maps',
      trips,
    },
    null,
    2,
  )
  const url = URL.createObjectURL(
    new Blob([data], { type: 'application/json' }),
  )
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `atlas-navigation-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export function TripHistory({
  trips,
  onDelete,
  onClear,
  onReplay,
}: TripHistoryProps) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            aria-label="Open saved trips"
            className="h-10 rounded-2xl border-white/80 bg-white/95 px-3 text-slate-700 shadow-[0_8px_28px_rgba(15,23,42,0.12)] backdrop-blur hover:bg-white"
            variant="outline"
          />
        }
      >
        <BookmarkSquareIcon className="size-4 text-blue-600" />
        <span className="hidden sm:inline">Saved trips</span>
        {trips.length ? (
          <span className="flex size-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-semibold text-white">
            {trips.length}
          </span>
        ) : null}
      </SheetTrigger>
      <SheetContent className="w-full gap-0 bg-white sm:max-w-[430px]" side="right">
        <SheetHeader className="px-5 pb-4 pt-5">
          <div className="flex items-start justify-between pr-10">
            <div>
              <SheetTitle className="text-xl font-semibold tracking-tight">
                Navigation history
              </SheetTitle>
              <SheetDescription className="mt-1">
                Trips are saved locally on this device.
              </SheetDescription>
            </div>
          </div>
          {trips.length ? (
            <div className="mt-4 flex gap-2">
              <Button
                className="rounded-xl"
                onClick={() => exportTrips(trips)}
                size="sm"
                variant="outline"
              >
                <ArrowDownTrayIcon />
                Export JSON
              </Button>
              <Button
                className="rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                onClick={onClear}
                size="sm"
                variant="ghost"
              >
                <TrashIcon />
                Clear all
              </Button>
            </div>
          ) : null}
        </SheetHeader>
        <Separator />

        <div className="flex-1 overflow-y-auto p-4">
          {trips.length ? (
            <div className="space-y-3">
              {trips.map((trip) => {
                const durationSeconds = (trip.endedAt - trip.startedAt) / 1000
                return (
                  <article
                    key={trip.id}
                    className="group rounded-[20px] border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-[0_12px_30px_rgba(37,99,235,0.08)]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                        <MapIcon className="size-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-950">
                          {trip.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {new Intl.DateTimeFormat(undefined, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }).format(trip.startedAt)}
                        </p>
                      </div>
                      <Button
                        aria-label={`Delete trip to ${trip.title}`}
                        className="size-8 rounded-xl text-slate-400 opacity-70 hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                        onClick={() => onDelete(trip.id)}
                        size="icon"
                        variant="ghost"
                      >
                        <TrashIcon />
                      </Button>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="rounded-xl bg-slate-50 px-2.5 py-2">
                        <p className="text-[10px] uppercase tracking-wide text-slate-400">
                          Distance
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-800">
                          {formatDistance(trip.distanceMeters || trip.routeDistanceMeters)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 px-2.5 py-2">
                        <p className="text-[10px] uppercase tracking-wide text-slate-400">
                          Duration
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-800">
                          {formatDuration(durationSeconds)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 px-2.5 py-2">
                        <p className="text-[10px] uppercase tracking-wide text-slate-400">
                          Avg. speed
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-800">
                          {Math.round(trip.averageSpeedKmh)} km/h
                        </p>
                      </div>
                    </div>

                    <button
                      className="mt-3 flex w-full items-center justify-between rounded-xl px-1 py-1 text-xs font-medium text-blue-600"
                      onClick={() => onReplay(trip)}
                      type="button"
                    >
                      <span className="flex items-center gap-1.5">
                        <ClockIcon className="size-4" />
                        Show recorded route
                      </span>
                      <ChevronRightIcon className="size-3.5" />
                    </button>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="flex h-full min-h-80 flex-col items-center justify-center text-center">
              <div className="flex size-14 items-center justify-center rounded-[22px] bg-blue-50 text-blue-600">
                <BookmarkSquareIcon className="size-7" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-950">
                No saved trips yet
              </h3>
              <p className="mt-1 max-w-64 text-sm leading-relaxed text-slate-500">
                Start a route and choose “End &amp; save trip” to keep distance,
                speed, altitude and GPS points.
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

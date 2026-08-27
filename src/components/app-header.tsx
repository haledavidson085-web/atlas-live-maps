import {
  ArrowDownTrayIcon,
  CloudIcon,
  MapIcon,
  SignalSlashIcon,
} from '@heroicons/react/24/outline'

import { TripHistory } from '@/components/navigation/trip-history'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { SavedTrip } from '@/types/navigation'

type AppHeaderProps = {
  online: boolean
  trips: SavedTrip[]
  canInstall: boolean
  onInstall: () => void
  onDeleteTrip: (id: string) => void
  onClearTrips: () => void
  onReplayTrip: (trip: SavedTrip) => void
}

export function AppHeader({
  online,
  trips,
  canInstall,
  onInstall,
  onDeleteTrip,
  onClearTrips,
  onReplayTrip,
}: AppHeaderProps) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-[700] flex items-center justify-between gap-3 p-3 md:p-5">
      <div className="pointer-events-auto flex h-12 items-center gap-2.5 rounded-[20px] border border-white/80 bg-white/95 px-3.5 shadow-[0_10px_35px_rgba(15,23,42,0.14)] backdrop-blur">
        <div className="relative flex size-8 items-center justify-center overflow-hidden rounded-xl bg-blue-600 text-white">
          <MapIcon className="size-5" />
          <span className="absolute bottom-1 right-1 size-1.5 rounded-full bg-emerald-400 ring-2 ring-blue-600" />
        </div>
        <div>
          <p className="text-[15px] font-bold leading-none tracking-[-0.035em] text-slate-950">
            Atlas
          </p>
          <p className="mt-1 text-[9px] font-semibold uppercase leading-none tracking-[0.2em] text-slate-400">
            Live maps
          </p>
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-2">
        <Badge
          className="hidden h-9 rounded-2xl border-white/80 bg-white/95 px-3 text-slate-600 shadow-[0_8px_28px_rgba(15,23,42,0.1)] backdrop-blur sm:flex"
          variant="outline"
        >
          {online ? (
            <CloudIcon className="text-emerald-600" />
          ) : (
            <SignalSlashIcon className="text-amber-500" />
          )}
          {online ? 'Maps online' : 'Offline mode'}
        </Badge>
        {canInstall ? (
          <Button
            className="h-10 rounded-2xl border-white/80 bg-white/95 px-3 text-slate-700 shadow-[0_8px_28px_rgba(15,23,42,0.12)] backdrop-blur hover:bg-white"
            onClick={onInstall}
            variant="outline"
          >
            <ArrowDownTrayIcon />
            <span className="hidden sm:inline">Install</span>
          </Button>
        ) : null}
        <TripHistory
          onClear={onClearTrips}
          onDelete={onDeleteTrip}
          onReplay={onReplayTrip}
          trips={trips}
        />
        <div className="flex size-10 items-center justify-center rounded-2xl border-2 border-white bg-slate-900 text-xs font-semibold text-white shadow-[0_8px_28px_rgba(15,23,42,0.16)]">
          AO
        </div>
      </div>
    </header>
  )
}

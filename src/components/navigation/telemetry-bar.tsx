import {
  ArrowPathRoundedSquareIcon,
  BoltIcon,
  ChevronUpIcon,
  CursorArrowRaysIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline'

import { Button } from '@/components/ui/button'
import { compassPoint } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import type { LivePoint } from '@/types/navigation'

type TelemetryBarProps = {
  point: LivePoint
  isLive: boolean
  online: boolean
  followLocation: boolean
  onFocusLocation: () => void
  onToggleFollow: () => void
}

export function TelemetryBar({
  point,
  isLive,
  online,
  followLocation,
  onFocusLocation,
  onToggleFollow,
}: TelemetryBarProps) {
  const speed = Math.round(point.speed * 3.6)
  const heading = Math.round(point.heading)

  return (
    <section
      aria-label="Live navigation telemetry"
      className="absolute right-3 top-24 z-[550] w-[176px] overflow-hidden rounded-[24px] border border-white/80 bg-slate-950/92 text-white shadow-[0_20px_55px_rgba(15,23,42,0.28)] backdrop-blur-xl md:bottom-6 md:left-1/2 md:right-auto md:top-auto md:w-auto md:-translate-x-1/2"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 md:hidden">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-300">
          <span
            className={cn(
              'size-1.5 rounded-full',
              isLive ? 'animate-pulse bg-emerald-400' : 'bg-amber-400',
            )}
          />
          {isLive ? 'Live GPS' : 'Preview'}
        </span>
        <span className="text-[10px] text-slate-400">{online ? 'Online' : 'Offline'}</span>
      </div>

      <div className="grid grid-cols-3 md:flex md:items-center">
        <div className="col-span-3 flex items-end justify-center gap-1 px-3 pb-3 pt-2 md:col-span-1 md:min-w-32 md:border-r md:border-white/10 md:px-5 md:py-3">
          <span className="text-[38px] font-semibold leading-none tracking-[-0.06em] md:text-3xl">
            {speed}
          </span>
          <span className="mb-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
            km/h
          </span>
        </div>

        <div className="border-t border-white/10 px-2 py-2.5 text-center md:min-w-28 md:border-r md:border-t-0 md:px-4 md:py-3">
          <CursorArrowRaysIcon
            className="mx-auto mb-1 size-4 text-blue-400 transition-transform"
            style={{ transform: `rotate(${heading}deg)` }}
          />
          <p className="text-sm font-semibold">
            {heading}° <span className="text-xs text-slate-400">{compassPoint(heading)}</span>
          </p>
          <p className="text-[9px] uppercase tracking-wider text-slate-500">Heading</p>
        </div>

        <div className="border-l border-t border-white/10 px-2 py-2.5 text-center md:min-w-28 md:border-r md:border-t-0 md:px-4 md:py-3">
          <ChevronUpIcon className="mx-auto mb-1 size-4 text-emerald-400" />
          <p className="text-sm font-semibold">
            {point.altitude === null ? '—' : Math.round(point.altitude)}
            <span className="ml-0.5 text-[10px] text-slate-400">m</span>
          </p>
          <p className="text-[9px] uppercase tracking-wider text-slate-500">Altitude</p>
        </div>

        <div className="border-l border-t border-white/10 px-2 py-2.5 text-center md:min-w-28 md:border-t-0 md:px-4 md:py-3">
          <BoltIcon className="mx-auto mb-1 size-4 text-amber-400" />
          <p className="text-sm font-semibold">
            {point.accuracy ? `±${Math.round(point.accuracy)}` : '—'}
            <span className="ml-0.5 text-[10px] text-slate-400">m</span>
          </p>
          <p className="text-[9px] uppercase tracking-wider text-slate-500">Accuracy</p>
        </div>

        <div className="col-span-3 flex gap-1.5 border-t border-white/10 p-2 md:col-span-1 md:border-l md:border-t-0">
          <Button
            aria-label="Center map on location"
            className="h-9 flex-1 rounded-xl bg-white/10 text-white hover:bg-white/20 md:size-9 md:flex-none"
            onClick={onFocusLocation}
            size="icon"
            variant="ghost"
          >
            <MapPinIcon />
          </Button>
          <Button
            aria-label={followLocation ? 'Stop following location' : 'Follow location'}
            className={cn(
              'h-9 flex-1 rounded-xl text-white md:size-9 md:flex-none',
              followLocation ? 'bg-blue-600 hover:bg-blue-500' : 'bg-white/10 hover:bg-white/20',
            )}
            onClick={onToggleFollow}
            size="icon"
            variant="ghost"
          >
            <ArrowPathRoundedSquareIcon />
          </Button>
        </div>
      </div>
    </section>
  )
}

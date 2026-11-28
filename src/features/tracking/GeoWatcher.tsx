import { MapPin } from 'lucide-react'
import { useVisitDetection } from './useVisitDetection'

export function GeoWatcher() {
  const { dwell, discovered } = useVisitDetection()
  if (!dwell && !discovered) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--spacing-tabbar)+env(safe-area-inset-bottom)+0.75rem)] z-40 mx-auto flex max-w-content justify-center px-page">
      {dwell ? (
        <div role="status" className="flex items-center gap-3 rounded-pill bg-brand py-2 pr-4 pl-2 text-on-brand shadow-popover">
          <DwellRing progress={dwell.progress} />
          <span className="text-sm font-medium">You're near {dwell.spotName}</span>
        </div>
      ) : (
        <div role="status" className="flex items-center gap-3 rounded-pill border border-subtle bg-surface py-2 pr-4 pl-3 shadow-popover">
          <MapPin className="size-5 text-brand" />
          <span className="text-sm">
            <span className="font-semibold">New place discovered:</span> {discovered}
          </span>
        </div>
      )}
    </div>
  )
}

function DwellRing({ progress }: { progress: number }) {
  const radius = 11
  const circumference = 2 * Math.PI * radius
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" className="-rotate-90" aria-hidden="true">
      <circle cx="14" cy="14" r={radius} fill="none" stroke="var(--on-brand-muted)" strokeOpacity="0.35" strokeWidth="3" />
      <circle
        cx="14"
        cy="14"
        r={radius}
        fill="none"
        stroke="var(--reward)"
        strokeWidth="3"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - Math.min(1, progress))}
        className="transition-[stroke-dashoffset] duration-200 ease-linear"
      />
    </svg>
  )
}

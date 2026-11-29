import { Check, MapPin, Navigation, Plus } from 'lucide-react'
import type { Spot } from '@/data'
import { Button } from '@/components/ui/button'
import { formatDay } from '@/lib/format'
import { mapsLinkTarget, mapsUrl } from '@/lib/maps'
import type { Visit } from '@/state/model'

interface SpotListProps {
  title: string
  note?: string
  spots: Spot[]
  visitsBySpot: Map<string, Visit>
  onLog?: (spot: Spot) => void
}

export function SpotList({ title, note, spots, visitsBySpot, onLog }: SpotListProps) {
  if (spots.length === 0) return null
  return (
    <div>
      <h2 className="font-display text-lg leading-tight">{title}</h2>
      {note && <p className="mt-0.5 text-sm text-muted">{note}</p>}
      <ul className="mt-2 row-list">
        {spots.map((spot) => (
          <SpotRow key={spot.id} spot={spot} visit={visitsBySpot.get(spot.id)} onLog={onLog} />
        ))}
      </ul>
    </div>
  )
}

function SpotRow({ spot, visit, onLog }: { spot: Spot; visit?: Visit; onLog?: (spot: Spot) => void }) {
  return (
    <li className="flex gap-3 py-4">
      <VisitMark spot={spot} visit={visit} onLog={onLog} />

      <div className="min-w-0 flex-1">
        <p className="leading-snug font-semibold">{spot.name}</p>
        <p className="text-sm text-muted">{spot.district}</p>
        {spot.hint && <p className="mt-1.5 text-sm">{spot.hint}</p>}

        <div className="mt-3 flex items-center gap-4">
          {visit ? (
            <span className="text-sm font-medium">Visited {formatDay(visit.at)}</span>
          ) : (
            onLog && (
              <Button size="sm" className="h-8 rounded-control px-3" onClick={() => onLog(spot)}>
                Log visit
              </Button>
            )
          )}
          <a
            href={mapsUrl(spot)}
            target={mapsLinkTarget}
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand"
          >
            <Navigation className="size-3.5" />
            Directions
          </a>
        </div>
      </div>

      {visit?.photo && (
        <img src={visit.photo} alt={`Your photo at ${spot.name}`} className="size-16 shrink-0 rounded-control object-cover" />
      )}
    </li>
  )
}

// A bare circle reads as a checkbox, so it logs the visit like the button does.
function VisitMark({ spot, visit, onLog }: { spot: Spot; visit?: Visit; onLog?: (spot: Spot) => void }) {
  if (visit) {
    return (
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill bg-reward text-on-reward">
        <Check className="size-3.5" strokeWidth={3.5} />
      </span>
    )
  }
  if (!onLog) {
    return (
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center text-muted">
        <MapPin className="size-5" />
      </span>
    )
  }
  return (
    <button
      type="button"
      onClick={() => onLog(spot)}
      aria-label={`Log visit at ${spot.name}`}
      className="relative mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill border-2 border-brand text-brand after:absolute after:-inset-2.5 active:bg-surface-muted"
    >
      <Plus className="size-3.5" strokeWidth={3} />
    </button>
  )
}

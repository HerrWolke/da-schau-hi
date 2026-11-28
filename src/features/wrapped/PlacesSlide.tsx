import { MapPin } from 'lucide-react'
import { getBonusSpot } from '@/data'
import { formatDay } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { SceneCard } from './MunichScene'
import { SlideHeading } from './SlideHeading'

export function PlacesSlide() {
  const { state, toggleDiscoveryKept } = useApp()
  const places = state.discoveries.flatMap((discovery) => {
    const spot = getBonusSpot(discovery.bonusSpotId)
    return spot ? [{ ...discovery, spot }] : []
  })

  return (
    <div className="space-y-section">
      <SlideHeading
        title="New places you found"
        subtitle="Spots outside your challenges that you passed by. Keep the ones that belong in your recap."
      />
      {places.length === 0 ? (
        <SceneCard scene="route" title="No new places this time">
          <p>Next month, take the long way home. Spots you pass outside your challenges show up here.</p>
        </SceneCard>
      ) : (
        <ul className="row-list">
          {places.map(({ bonusSpotId, kept, at, spot }) => (
            <li key={bonusSpotId} className="flex items-center gap-3 py-3">
              <MapPin className={cn('size-5 shrink-0', kept ? 'text-reward' : 'text-muted')} />
              <div className={cn('min-w-0 flex-1', !kept && 'text-muted line-through')}>
                <p className="leading-snug font-semibold">{spot.name}</p>
                <p className="text-sm text-muted">
                  {spot.district}, {formatDay(at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleDiscoveryKept(bonusSpotId)}
                aria-pressed={kept}
                className={cn(
                  'shrink-0 rounded-pill px-3.5 py-1.5 text-sm font-semibold transition-colors',
                  kept ? 'bg-reward text-on-reward' : 'border border-subtle text-muted',
                )}
              >
                {kept ? 'Keep' : 'Removed'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

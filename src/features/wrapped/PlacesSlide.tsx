import { Check, MapPin } from 'lucide-react'
import { formatDay, monthName } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { SceneCard } from './MunichScene'
import { SlideHeading } from './SlideHeading'
import { useRecap } from './useRecap'

export function PlacesSlide() {
  const { toggleRecapPlace } = useApp()
  const { places, month } = useRecap()

  return (
    <div className="space-y-section">
      <SlideHeading
        title="New places you found"
        subtitle={`You also passed by these spots along the way! Every place you keep joins your ${monthName(month)} memories and your share card. Tap Kept to leave one out.`}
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
                onClick={() => toggleRecapPlace(bonusSpotId)}
                aria-pressed={kept}
                className={cn(
                  'flex shrink-0 items-center gap-1 rounded-pill px-3.5 py-1.5 text-sm font-semibold transition-colors',
                  kept ? 'bg-reward text-on-reward' : 'border border-subtle text-muted',
                )}
              >
                {kept ? (
                  <>
                    <Check className="size-4" strokeWidth={3} /> Kept
                  </>
                ) : (
                  'Keep'
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

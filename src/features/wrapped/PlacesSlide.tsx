import { Check, Footprints, MapPin } from 'lucide-react'
import { formatDay, monthName } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { SceneCard } from './MunichScene'
import { SlideHeading } from './SlideHeading'
import { StepStrip, type Step } from './StepStrip'
import { useRecap } from './useRecap'

const placeSteps: Step[] = [
  {
    visual: (
      <span className="flex size-11 items-center justify-center rounded-pill bg-surface-muted">
        <Footprints className="size-5" />
      </span>
    ),
    caption: 'Wander off your challenge route',
  },
  {
    visual: (
      <span className="flex size-11 items-center justify-center rounded-pill bg-reward text-on-reward">
        <MapPin className="size-5" strokeWidth={2.5} />
      </span>
    ),
    caption: 'Pass a spot worth knowing',
  },
  {
    visual: (
      <span className="flex items-center gap-1 rounded-pill bg-reward px-2.5 py-1 text-xs font-semibold text-on-reward">
        <Check className="size-3.5" strokeWidth={3} /> Kept
      </span>
    ),
    caption: 'Keep it for your recap',
  },
]

export function PlacesSlide() {
  const { toggleRecapPlace } = useApp()
  const { places, month } = useRecap()

  return (
    <div className="space-y-section">
      <div>
        <SlideHeading
          title="New places you found"
          subtitle={places.length > 0 ? 'You also passed these spots along the way!' : undefined}
        />
        {places.length > 0 && (
          <StepStrip steps={placeSteps} label="How new places work">
            Kept places join your {monthName(month)} recap and your share card. Tap Kept to leave one out.
          </StepStrip>
        )}
      </div>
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

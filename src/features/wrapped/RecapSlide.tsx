import { Pictogram } from '@/components/Pictogram'
import { TallyRing } from '@/components/TallyRing'
import { formatDay, monthName, pluralWord } from '@/lib/format'
import { MONTHLY_GOAL } from '@/state/model'
import { goalRingGroups } from '@/state/selectors'
import { RecapPhotos } from './RecapPhotos'
import { SlideHeading } from './SlideHeading'
import { useRecap } from './useRecap'
import type { VisitPhotos } from './useVisitPhotos'

export function RecapSlide({ visitPhotos, onOpenPhoto }: { visitPhotos: VisitPhotos; onOpenPhoto: (index: number) => void }) {
  const { month, challenges: active, completed, visits: recapVisits } = useRecap()
  const visits = recapVisits.length
  const done = completed.length
  const started = active.filter((entry) => !entry.completed && entry.visitedSpotIds.size > 0)

  return (
    <div className="space-y-section">
      <SlideHeading title={`Your ${monthName(month)} in Minga`} />

      <div className="flex flex-col items-center">
        <TallyRing size={208} stroke={14} groups={goalRingGroups(active)} label={`${visits} visits, ${done} challenges complete`}>
          <span className="font-display text-6xl leading-none tabular-nums">{visits}</span>
          <span className="mt-1 text-sm text-muted">{pluralWord(visits, 'visit')}</span>
        </TallyRing>
        <p className="mt-4 font-display text-xl">
          {done >= MONTHLY_GOAL ? 'Monthly goal reached' : `${done} of ${MONTHLY_GOAL} challenges done`}
          {done > MONTHLY_GOAL && `, +${done - MONTHLY_GOAL} bonus`}
        </p>
      </div>

      <RecapPhotos visitPhotos={visitPhotos} onOpenPhoto={onOpenPhoto} />

      {(completed.length > 0 || started.length > 0) && (
        <ul className="row-list">
          {completed.map(({ challenge, completedAt }) => (
            <li key={challenge.key} className="flex items-center gap-3 py-3">
              <Pictogram category={challenge.category} className="size-6 shrink-0 text-reward" />
              <span className="min-w-0 flex-1 font-semibold">{challenge.title}</span>
              {completedAt && <span className="text-sm text-muted">{formatDay(completedAt)}</span>}
            </li>
          ))}
          {started.map(({ challenge, visitedSpotIds }) => (
            <li key={challenge.key} className="flex items-center gap-3 py-3 text-muted">
              <Pictogram category={challenge.category} className="size-6 shrink-0" />
              <span className="min-w-0 flex-1">{challenge.title}</span>
              <span className="text-sm">
                {visitedSpotIds.size}/{challenge.targetVisits}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

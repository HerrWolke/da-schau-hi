import { Pictogram } from '@/components/Pictogram'
import { TallyRing } from '@/components/TallyRing'
import { formatDay, monthName, pluralWord, withCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import { MONTHLY_GOAL } from '@/state/model'
import { goalRingGroups } from '@/state/selectors'
import { inRecapOrder } from './photoOrder'
import { PhotoStory } from './PhotoStory'
import { GalleryNote, RecapPhotos } from './RecapPhotos'
import { SlideHeading } from './SlideHeading'
import { useRecap } from './useRecap'
import type { VisitPhotos } from './useVisitPhotos'

export function RecapSlide({ visitPhotos }: { visitPhotos: VisitPhotos }) {
  const { month, challenges } = useRecap()
  const hasPhotos = visitPhotos.photos.length > 0

  return (
    <div className={cn('flex flex-col gap-4', hasPhotos && 'h-full')}>
      <SlideHeading title={`Your ${monthName(month)} in Minga`} />
      <RecapSummary />
      {hasPhotos ? (
        <>
          <PhotoStory photos={inRecapOrder(visitPhotos.photos, challenges)} className="-mx-page min-h-80 flex-1" />
          <GalleryNote visitPhotos={visitPhotos} />
        </>
      ) : (
        <>
          <RecapPhotos visitPhotos={visitPhotos} />
          <ChallengeList />
        </>
      )}
    </div>
  )
}

function RecapSummary() {
  const { challenges: active, completed, visits: recapVisits } = useRecap()
  const visits = recapVisits.length
  const done = completed.length
  let goal = `${done} of ${MONTHLY_GOAL} challenges done`
  if (done >= MONTHLY_GOAL) goal = 'Monthly goal reached'
  if (done > MONTHLY_GOAL) goal += `, +${done - MONTHLY_GOAL} bonus`

  return (
    <div className="flex items-center gap-3 self-start rounded-pill bg-surface-muted py-1.5 pr-5 pl-1.5">
      <TallyRing size={44} stroke={5} groups={goalRingGroups(active)} label={`${done} challenges complete`}>
        <span className="font-display text-sm leading-none tabular-nums">{done}</span>
      </TallyRing>
      <p className="text-sm leading-snug">
        <span className="block font-semibold">{withCount(visits, 'visit')}</span>
        <span className="block text-muted">{goal}</span>
      </p>
    </div>
  )
}

function ChallengeList() {
  const { challenges: active, completed } = useRecap()
  const started = active.filter((entry) => !entry.completed && entry.visitedSpotIds.size > 0)
  if (completed.length === 0 && started.length === 0) return null

  return (
    <ul className="row-list">
      {completed.map(({ challenge, completedAt }) => (
        <li key={challenge.key} className="flex items-center gap-3 py-3">
          <Pictogram challenge={challenge} className="size-6 shrink-0 text-reward" />
          <span className="min-w-0 flex-1 font-semibold">{challenge.title}</span>
          {completedAt && <span className="text-sm text-muted">{formatDay(completedAt)}</span>}
        </li>
      ))}
      {started.map(({ challenge, visitedSpotIds }) => (
        <li key={challenge.key} className="flex items-center gap-3 py-3 text-muted">
          <Pictogram challenge={challenge} className="size-6 shrink-0" />
          <span className="min-w-0 flex-1">{challenge.title}</span>
          <span className="text-sm">
            {visitedSpotIds.size}/{challenge.targetVisits} {pluralWord(challenge.targetVisits, 'spot')}
          </span>
        </li>
      ))}
    </ul>
  )
}

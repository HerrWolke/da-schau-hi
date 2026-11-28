import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight, MapPinOff, Plus } from 'lucide-react'
import { CURRENT_MONTH } from '@/data'
import { ChallengeRing } from '@/components/ChallengeRing'
import { KindlIcon } from '@/components/KindlIcon'
import { TallyRing } from '@/components/TallyRing'
import { openLocationSettings } from '@/features/tracking/location'
import { formatDay, monthName, pluralWord, withCount } from '@/lib/format'
import { isNativeApp } from '@/lib/platform'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { MONTHLY_GOAL } from '@/state/model'
import {
  activeChallenges,
  canPickUpMore,
  challengeStatus,
  goalRingGroups,
  pickableChallenges,
  type ActiveChallenge,
} from '@/state/selectors'
import { PickUpDrawer } from './PickUpDrawer'

function goalCopy(done: number): { title: string; subtitle: string } {
  const left = MONTHLY_GOAL - done
  if (done === 0) return { title: `${MONTHLY_GOAL} to go`, subtitle: `Complete ${MONTHLY_GOAL} challenges this month.` }
  if (left > 1) return { title: `${left} to go`, subtitle: `${done} done. Keep it rolling.` }
  if (left === 1) return { title: '1 to go!', subtitle: 'One more for your monthly goal.' }
  if (left === 0) return { title: 'Goal reached!', subtitle: 'Every extra challenge is a bonus.' }
  const bonus = -left
  const cheer = bonus === 1 ? 'Sauber!' : bonus === 2 ? 'Respekt!' : 'Wahnsinn!'
  return { title: `${cheer} +${bonus}`, subtitle: `${withCount(bonus, 'bonus challenge')} on top of your goal.` }
}

export function MonthDashboard() {
  const { state, geoStatus, openWrapped } = useApp()
  const [pickingUp, setPickingUp] = useState(false)
  const active = activeChallenges(state)
  const inProgress = active.filter((entry) => !entry.completed)
  const completed = active
    .filter((entry) => entry.completed)
    .sort((first, second) => (first.completedAt ?? 0) - (second.completedAt ?? 0))
  const done = completed.length
  const visits = state.visits.length
  const discoveries = state.discoveries.length
  const { title, subtitle } = goalCopy(done)
  const showPickUp = canPickUpMore(state)
  const everythingDone = inProgress.length === 0 && pickableChallenges(state).length === 0
  const locationOff = geoStatus === 'denied' || geoStatus === 'unavailable'

  return (
    <section className="space-y-section">
      <div className="flex items-center gap-5">
        <TallyRing size={120} stroke={10} groups={goalRingGroups(active)} label={`${done} of ${MONTHLY_GOAL} challenges done this month`}>
          <span className={cn('font-display text-4xl leading-none tabular-nums', done >= MONTHLY_GOAL && 'text-brand')}>{done}</span>
          <span className="mt-1 text-xs text-muted">{done > MONTHLY_GOAL ? 'done' : `of ${MONTHLY_GOAL} done`}</span>
        </TallyRing>
        <div className="min-w-0">
          <h1 className="font-display text-[28px] leading-none">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          {(visits > 0 || discoveries > 0) && (
            <p className="mt-1 text-sm text-muted">
              {withCount(visits, 'visit')}
              {discoveries > 0 && `, ${discoveries} new ${pluralWord(discoveries, 'place')}`} so far
            </p>
          )}
        </div>
      </div>

      {locationOff && <LocationNotice />}

      {(inProgress.length > 0 || showPickUp) && (
        <div>
          {done > 0 && <h2 className="mb-2 font-display text-lg leading-tight">In progress</h2>}
          <ul className="row-list">
            {inProgress.map((entry) => (
              <li key={entry.challenge.id}>
                <ChallengeRow entry={entry} />
              </li>
            ))}
            {showPickUp && (
              <li>
                <button type="button" onClick={() => setPickingUp(true)} className="tap-row flex items-center gap-4 py-4">
                  <span className="flex size-16 shrink-0 items-center justify-center rounded-pill border-2 border-dashed border-subtle text-brand">
                    <Plus className="size-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-semibold">Pick up another challenge</span>
                    <span className="mt-0.5 block text-sm text-muted">
                      {done >= MONTHLY_GOAL ? 'Go for a bonus. Totally optional.' : 'A slot is free. Adding one is optional.'}
                    </span>
                  </span>
                </button>
              </li>
            )}
          </ul>
        </div>
      )}

      {everythingDone && <p className="text-sm text-muted">You've done every challenge on offer this month.</p>}

      {done > 0 && (
        <div>
          <h2 className="mb-2 font-display text-lg leading-tight">Completed this month</h2>
          <ul className="row-list">
            {completed.map((entry) => (
              <li key={entry.challenge.id}>
                <ChallengeRow entry={entry} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={openWrapped}
        className="surface-inverse flex w-full items-center gap-4 rounded-card bg-rauten p-card text-left transition-transform active:scale-[0.99]"
      >
        <KindlIcon className="size-10 shrink-0 text-reward" />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg leading-tight">Your {monthName(CURRENT_MONTH)} Wrapped</span>
          <span className="mt-0.5 block text-sm text-muted">
            {state.wrapped ? 'Your recap and Kindl votes.' : 'Your month in review, and your Kindl votes to hand out.'}
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-muted" />
      </button>

      <PickUpDrawer open={pickingUp} onOpenChange={setPickingUp} />
    </section>
  )
}

function LocationNotice() {
  return (
    <div className="flex items-start gap-3 rounded-card bg-surface-muted p-card">
      <MapPinOff className="mt-0.5 size-5 shrink-0 text-danger" />
      <div className="text-sm">
        <p className="font-semibold">Location is off, so visits won't be detected.</p>
        {isNativeApp ? (
          <button type="button" onClick={openLocationSettings} className="mt-1 font-semibold text-brand">
            Open settings
          </button>
        ) : (
          <p className="mt-0.5 text-muted">Allow location for this site, or log visits by hand.</p>
        )}
      </div>
    </div>
  )
}

function ChallengeRow({ entry: { challenge, visitedSpotIds, completed, completedAt } }: { entry: ActiveChallenge }) {
  const visitedCount = visitedSpotIds.size
  const status =
    completed && completedAt && visitedCount === challenge.targetVisits
      ? `Completed ${formatDay(completedAt)}`
      : challengeStatus(visitedCount, challenge.targetVisits)

  return (
    <Link
      to="/challenge/$challengeId"
      params={{ challengeId: challenge.id }}
      className="tap-row flex items-center gap-4 py-4"
    >
      <ChallengeRing challenge={challenge} visitedCount={visitedCount} />
      <div className="min-w-0 flex-1">
        <p className="leading-snug font-semibold">{challenge.title}</p>
        <p className="mt-0.5 text-sm text-muted">{status}</p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </Link>
  )
}

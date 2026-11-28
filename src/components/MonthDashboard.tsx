import { useState } from 'react'
import { CURRENT_MONTH, monthName } from '@/data'
import { Link } from '@tanstack/react-router'
import { ChevronRight, MapPinOff, Plus } from 'lucide-react'
import { PickUpDrawer } from '@/components/PickUpDrawer'
import { Pictogram } from '@/components/Pictogram'
import { KindlIcon } from '@/components/KindlIcon'
import { TallyRing } from '@/components/TallyRing'
import { isNativeApp, openLocationSettings } from '@/lib/location'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import {
  activeChallenges,
  canPickUpMore,
  challengeStatus,
  goalRingGroups,
  MONTHLY_GOAL,
  pickableChallenges,
  type ActiveChallenge,
} from '@/state/model'

/** Headline + subline for the monthly goal. Past the goal, the hype escalates (in Bavarian). */
function goalCopy(done: number): { title: string; sub: string } {
  const left = MONTHLY_GOAL - done
  if (done === 0) return { title: `${MONTHLY_GOAL} to go`, sub: `Complete ${MONTHLY_GOAL} challenges this month.` }
  if (left > 1) return { title: `${left} to go`, sub: `${done} done. Keep it rolling.` }
  if (left === 1) return { title: '1 to go!', sub: 'One more for your monthly goal.' }
  if (left === 0) return { title: 'Goal reached!', sub: 'Every extra challenge is a bonus.' }
  const bonus = -left
  const word = bonus === 1 ? 'Sauber!' : bonus === 2 ? 'Respekt!' : 'Wahnsinn!'
  return { title: `${word} +${bonus}`, sub: `${bonus} bonus ${bonus === 1 ? 'challenge' : 'challenges'} on top of your goal.` }
}

/** The active month: a ring for the monthly goal, unfinished challenges, then completed ones. */
export function MonthDashboard() {
  const { state, geoStatus, openWrapped } = useApp()
  const [pickingUp, setPickingUp] = useState(false)
  const active = activeChallenges(state)
  const inProgress = active.filter((a) => !a.completed)
  const completed = active.filter((a) => a.completed).sort((a, b) => (a.completedAt ?? 0) - (b.completedAt ?? 0))
  const done = completed.length
  const visits = state.visits.length
  const discoveries = state.discoveries.length
  const { title, sub } = goalCopy(done)

  const groups = goalRingGroups(active)

  const showPickUp = canPickUpMore(state)
  const allDone = inProgress.length === 0 && pickableChallenges(state).length === 0

  return (
    <section className="space-y-section">
      <div className="flex items-center gap-5">
        <TallyRing size={120} stroke={10} groups={groups} label={`${done} of ${MONTHLY_GOAL} challenges done this month`}>
          <span className={cn('font-display text-4xl leading-none tabular-nums', done >= MONTHLY_GOAL && 'text-brand')}>
            {done}
          </span>
          <span className="mt-1 text-xs text-muted">{done > MONTHLY_GOAL ? 'done' : `of ${MONTHLY_GOAL} done`}</span>
        </TallyRing>
        <div className="min-w-0">
          <h1 className="font-display text-[28px] leading-none">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{sub}</p>
          {(visits > 0 || discoveries > 0) && (
            <p className="mt-1 text-sm text-muted">
              {visits} {visits === 1 ? 'visit' : 'visits'}
              {discoveries > 0 && `, ${discoveries} new ${discoveries === 1 ? 'place' : 'places'}`} so far
            </p>
          )}
        </div>
      </div>

      {(state.picks.length > 0 && (geoStatus === 'denied' || geoStatus === 'unavailable')) && (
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
      )}

      {(inProgress.length > 0 || showPickUp) && (
        <div>
          {done > 0 && <h2 className="mb-2 font-display text-lg leading-tight">In progress</h2>}
          <ul className="divide-y divide-subtle border-y border-subtle">
            {inProgress.map((a) => (
              <li key={a.challenge.id}>
                <ChallengeRow item={a} />
              </li>
            ))}
            {showPickUp && (
              <li>
                <button
                  type="button"
                  onClick={() => setPickingUp(true)}
                  className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-4 rounded-control px-2 py-4 text-left transition-colors active:bg-surface-muted"
                >
                  <span className="flex size-16 shrink-0 items-center justify-center rounded-pill border-2 border-dashed border-subtle text-brand">
                    <Plus className="size-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">Pick up another challenge</span>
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

      {allDone && <p className="text-sm text-muted">You've done every challenge on offer this month.</p>}

      {done > 0 && (
        <div>
          <h2 className="mb-2 font-display text-lg leading-tight">Completed this month</h2>
          <ul className="divide-y divide-subtle border-y border-subtle">
            {completed.map((a) => (
              <li key={a.challenge.id}>
                <ChallengeRow item={a} />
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

function ChallengeRow({ item: { challenge, visitedSpotIds, completed, completedAt } }: { item: ActiveChallenge }) {
  const count = visitedSpotIds.size
  const target = challenge.targetVisits
  const status =
    completed && completedAt && count === target
      ? `Completed ${new Date(completedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
      : challengeStatus(count, target)

  return (
    <Link
      to="/challenge/$challengeId"
      params={{ challengeId: challenge.id }}
      className="-mx-2 flex items-center gap-4 rounded-control px-2 py-4 transition-colors active:bg-surface-muted"
    >
      <TallyRing
        size={64}
        stroke={6}
        groups={[{ total: target, filled: count }]}
        label={`${Math.min(count, target)} of ${target} visits`}
      >
        <Pictogram category={challenge.category} className={cn('size-5', completed ? 'text-on-reward' : 'text-brand')} />
        <span className="mt-0.5 text-[11px] font-semibold tabular-nums">
          {Math.min(count, target)}/{target}
        </span>
      </TallyRing>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">{challenge.title}</p>
        <p className="mt-0.5 text-sm text-muted">{status}</p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </Link>
  )
}

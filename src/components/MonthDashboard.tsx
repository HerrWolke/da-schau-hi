import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight, Plus } from 'lucide-react'
import { PickUpDrawer } from '@/components/PickUpDrawer'
import { Pictogram } from '@/components/Pictogram'
import { TallyRing } from '@/components/TallyRing'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { activeChallenges, canPickUpMore, challengeStatus, type ActiveChallenge } from '@/state/model'

/** The active month: one tally ring for the whole month, then a ring per challenge. */
export function MonthDashboard() {
  const { state } = useApp()
  const [pickingUp, setPickingUp] = useState(false)
  const active = activeChallenges(state)
  const done = active.filter((a) => a.completed).length
  const visitsLeft = active.reduce((n, a) => n + Math.max(0, a.challenge.targetVisits - a.visitedSpotIds.size), 0)
  const visits = state.visits.length
  const discoveries = state.discoveries.length

  return (
    <section className="space-y-section">
      <div className="flex items-center gap-5">
        <TallyRing
          size={120}
          stroke={10}
          groups={active.map((a) => ({ total: a.challenge.targetVisits, filled: a.visitedSpotIds.size }))}
          label={`${visits} visits, ${done} of ${active.length} challenges complete`}
        >
          <span className="font-display text-4xl leading-none tabular-nums">{visits}</span>
          <span className="mt-1 text-xs text-muted">{visits === 1 ? 'visit' : 'visits'}</span>
        </TallyRing>
        <div className="min-w-0">
          <h1 className="font-display text-[28px] leading-none">
            {done} of {active.length} done
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {visitsLeft === 0
              ? 'All challenges complete. Extra visits still go into your recap.'
              : `${visitsLeft} more ${visitsLeft === 1 ? 'visit' : 'visits'} to finish your ${active.length === 1 ? 'challenge' : 'challenges'}.`}
          </p>
          {discoveries > 0 && (
            <p className="mt-1 text-sm text-muted">
              {discoveries} new {discoveries === 1 ? 'place' : 'places'} discovered
            </p>
          )}
        </div>
      </div>

      <ul className="divide-y divide-subtle border-y border-subtle">
        {active.map((a) => (
          <li key={a.challenge.id}>
            <ChallengeRow item={a} />
          </li>
        ))}
        {canPickUpMore(state) && (
          <li>
            <button type="button" onClick={() => setPickingUp(true)} className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-4 rounded-control px-2 py-4 text-left transition-colors active:bg-surface-muted">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-pill border-2 border-dashed border-subtle text-brand">
                <Plus className="size-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-snug">Pick up another challenge</span>
                <span className="mt-0.5 block text-sm text-muted">A slot is free. Adding one is optional.</span>
              </span>
            </button>
          </li>
        )}
      </ul>

      <PickUpDrawer open={pickingUp} onOpenChange={setPickingUp} />
    </section>
  )
}

function ChallengeRow({ item: { challenge, visitedSpotIds, completed } }: { item: ActiveChallenge }) {
  const count = visitedSpotIds.size
  const target = challenge.targetVisits
  const status = challengeStatus(count, target)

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
        <p className={cn('mt-0.5 text-sm', completed ? 'font-medium text-foreground' : 'text-muted')}>{status}</p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </Link>
  )
}

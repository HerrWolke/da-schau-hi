import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { Pictogram } from '@/components/Pictogram'
import { TallyRing } from '@/components/TallyRing'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { activeChallenges, type ActiveChallenge } from '@/state/model'

/** The active month: one tally ring for the whole month, then a ring per challenge. */
export function MonthDashboard() {
  const { state, resetPicks } = useApp()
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
              : `${visitsLeft} more ${visitsLeft === 1 ? 'visit' : 'visits'} to finish your challenges.`}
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
      </ul>

      {visits === 0 && (
        <button type="button" onClick={resetPicks} className="mx-auto block text-sm text-muted underline">
          Change my picks
        </button>
      )}
    </section>
  )
}

function ChallengeRow({ item: { challenge, visitedSpotIds, completed } }: { item: ActiveChallenge }) {
  const count = visitedSpotIds.size
  const target = challenge.targetVisits
  const extra = Math.max(0, count - target)
  const left = target - count

  const status = completed
    ? extra > 0
      ? `Complete, plus ${extra} extra ${extra === 1 ? 'visit' : 'visits'}`
      : 'Complete'
    : count === 0
      ? `Visit ${target} spots to complete`
      : `${left} more ${left === 1 ? 'visit' : 'visits'} to go`

  return (
    <Link
      to="/challenge/$challengeId"
      params={{ challengeId: challenge.id }}
      className="flex items-center gap-4 py-4"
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

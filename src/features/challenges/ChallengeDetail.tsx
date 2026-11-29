import { Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import type { Challenge, Spot } from '@/data'
import { ChallengeRing } from '@/components/ChallengeRing'
import { useApp } from '@/state/context'
import type { Visit } from '@/state/model'
import { challengeStatus, findActiveChallenge } from '@/state/selectors'
import { DropChallenge } from './DropChallenge'
import { SpotList } from './SpotList'

export function ChallengeDetail({ challenge }: { challenge: Challenge }) {
  const { state, openCheckIn } = useApp()
  const active = findActiveChallenge(state, challenge.key)
  const visitedCount = active?.visitedSpotIds.size ?? 0
  const visitsBySpot = new Map<string, Visit>(
    state.visits.filter((visit) => visit.challengeKey === challenge.key).map((visit) => [visit.spotId, visit]),
  )
  const assignedIds = active?.pick.assignedSpotIds ?? []
  const assigned = assignedIds.flatMap((spotId) => challenge.spots.find((spot) => spot.id === spotId) ?? [])
  const others = challenge.spots.filter((spot) => !assignedIds.includes(spot.id))

  const onLog = active
    ? (spot: Spot) => openCheckIn({ challengeKey: challenge.key, spotId: spot.id, source: 'manual' })
    : undefined

  return (
    <section className="space-y-section">
      <Link to="/" className="-ml-1 inline-flex items-center gap-0.5 text-sm text-muted">
        <ChevronLeft className="size-4" />
        All challenges
      </Link>

      <div className="flex items-center gap-5">
        <ChallengeRing challenge={challenge} visitedCount={visitedCount} size="lg" />
        <div className="min-w-0">
          <h1 className="font-display text-2xl leading-tight">{challenge.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {active ? challengeStatus(visitedCount, challenge.targetVisits) : "Not one of this month's picks"}
          </p>
        </div>
      </div>

      <p className="text-[15px]">{challenge.subtitle}</p>

      {active && (
        <SpotList
          title="Your spots"
          note="Dealt to you at random. Visit any 3."
          spots={assigned}
          visitsBySpot={visitsBySpot}
          onLog={onLog}
        />
      )}
      <SpotList
        title={active ? 'More spots' : 'Spots'}
        note={active ? 'Not dealt to you, but visits here count too.' : undefined}
        spots={others}
        visitsBySpot={visitsBySpot}
        onLog={onLog}
      />

      <p className="text-xs text-muted">Spot list from {challenge.dataSource}</p>

      {active && !active.completed && <DropChallenge challenge={challenge} visitedCount={visitedCount} />}
    </section>
  )
}

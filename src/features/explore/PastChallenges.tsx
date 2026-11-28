import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { CURRENT_MONTH, type Challenge } from '@/data'
import { PictogramTile } from '@/components/Pictogram'
import { Button } from '@/components/ui/button'
import { monthLabel, monthName, withCount } from '@/lib/format'
import { useApp } from '@/state/context'
import { gaveKindl, type SpotStanding } from './leaderboard'
import { StandingRow } from './StandingRow'
import { usePaged } from './usePaged'

const CHALLENGES_PER_PAGE = 5

export interface PastChallengeGroup {
  challenge: Challenge
  recommended: SpotStanding[]
}

export function PastChallenges({
  groups,
  ranked,
  onOpenSpot,
}: {
  groups: PastChallengeGroup[]
  ranked: boolean
  onOpenSpot: (standing: SpotStanding) => void
}) {
  const { visible, remaining, showMore } = usePaged(groups, CHALLENGES_PER_PAGE)
  if (groups.length === 0) return null

  return (
    <section className="space-y-section">
      <div>
        <h2 className="font-display text-[22px] leading-tight">Past challenges</h2>
        <p className="mt-1.5 text-[15px] text-muted">
          The community’s picks from earlier months. Missed one? Bring it back for {monthName(CURRENT_MONTH)}.
        </p>
      </div>
      {visible.map((group) => (
        <PastChallenge key={group.challenge.id} group={group} ranked={ranked} onOpenSpot={onOpenSpot} />
      ))}
      {remaining > 0 && (
        <Button variant="secondary" size="cta" onClick={showMore}>
          Show {withCount(Math.min(remaining, CHALLENGES_PER_PAGE), 'more challenge')}
        </Button>
      )}
    </section>
  )
}

function PastChallenge({
  group: { challenge, recommended },
  ranked,
  onOpenSpot,
}: {
  group: PastChallengeGroup
  ranked: boolean
  onOpenSpot: (standing: SpotStanding) => void
}) {
  const { state, activateChallenge } = useApp()
  const activated = state.activatedChallengeIds.includes(challenge.id)
  const picked = state.picks.some((pick) => pick.challengeId === challenge.id)

  return (
    <article className="space-y-3">
      <div className="flex items-start gap-4">
        <PictogramTile category={challenge.category} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg leading-tight">{challenge.title}</h3>
          <p className="mt-0.5 text-sm text-muted">Ran in {monthLabel(challenge.month)}</p>
          <p className="mt-1 text-sm">{challenge.subtitle}</p>
        </div>
      </div>

      {recommended.length > 0 && (
        <ol className="row-list" aria-label={`Recommended spots of ${challenge.title}`}>
          {recommended.map((standing, index) => (
            <li key={standing.spot.id}>
              <StandingRow
                standing={standing}
                rank={ranked ? index + 1 : undefined}
                yourKindl={gaveKindl(state.communitySubmissions, challenge.id, standing.spot.id)}
                onOpen={onOpenSpot}
              />
            </li>
          ))}
        </ol>
      )}

      {activated ? (
        <p className="flex items-start gap-2 text-sm">
          <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={3} />
          <span>
            {picked ? (
              'You’re on it this month.'
            ) : state.picks.length === 0 ? (
              'Back on offer. You’ll find it in your challenge picker.'
            ) : (
              <>
                Back on offer. Pick it up from{' '}
                <Link to="/" className="font-semibold text-brand">
                  {monthName(CURRENT_MONTH)}
                </Link>{' '}
                when a slot is free.
              </>
            )}
          </span>
        </p>
      ) : (
        <Button size="cta" onClick={() => activateChallenge(challenge.id)}>
          Activate challenge
        </Button>
      )}
    </article>
  )
}

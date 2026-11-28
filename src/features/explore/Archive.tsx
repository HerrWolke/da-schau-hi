import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { archivedChallenges, CURRENT_MONTH, type Challenge } from '@/data'
import { PictogramTile } from '@/components/Pictogram'
import { Button } from '@/components/ui/button'
import { monthLabel, monthName } from '@/lib/format'
import { useApp } from '@/state/context'
import { gaveKindl, rankSpots } from './leaderboard'
import { RankedSpotRow } from './RankedSpotRow'

const WINNERS_SHOWN = 3

export function Archive() {
  const archived = archivedChallenges()

  return (
    <section className="space-y-section">
      <div>
        <h1 className="font-display text-[28px] leading-[1.1]">Past challenges</h1>
        <p className="mt-2 text-[15px] text-muted">
          The community’s winners from earlier months. Missed one? Bring it back for {monthName(CURRENT_MONTH)}.
        </p>
      </div>
      {archived.length > 0 ? (
        archived.map((challenge) => <ArchivedChallenge key={challenge.id} challenge={challenge} />)
      ) : (
        <p className="text-sm text-muted">Nothing in the archive yet. Last month’s challenges land here.</p>
      )}
    </section>
  )
}

function ArchivedChallenge({ challenge }: { challenge: Challenge }) {
  const { state, activateChallenge } = useApp()
  const winners = rankSpots(state.communitySubmissions, [challenge.id]).slice(0, WINNERS_SHOWN)
  const activated = state.activatedChallengeIds.includes(challenge.id)
  const picked = state.picks.some((pick) => pick.challengeId === challenge.id)

  return (
    <article className="space-y-3">
      <div className="flex items-start gap-4">
        <PictogramTile category={challenge.category} />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg leading-tight">{challenge.title}</h2>
          <p className="mt-0.5 text-sm text-muted">Ran in {monthLabel(challenge.month)}</p>
          <p className="mt-1 text-sm">{challenge.subtitle}</p>
        </div>
      </div>

      {winners.length > 0 && (
        <ol className="row-list" aria-label={`Top spots of ${challenge.title}`}>
          {winners.map((entry, index) => (
            <li key={entry.spot.id}>
              <RankedSpotRow
                rank={index + 1}
                entry={entry}
                yourKindl={gaveKindl(state.communitySubmissions, challenge.id, entry.spot.id)}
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

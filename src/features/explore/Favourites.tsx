import { Button } from '@/components/ui/button'
import { withCount } from '@/lib/format'
import { useApp } from '@/state/context'
import { gaveKindl, MIN_VISITS_TO_RANK, standingKey, type SpotStanding } from './leaderboard'
import { StandingRow } from './StandingRow'
import { usePaged } from './usePaged'

const SPOTS_PER_PAGE = 10

export function Favourites({
  standings,
  onOpenSpot,
}: {
  standings: SpotStanding[]
  onOpenSpot: (standing: SpotStanding) => void
}) {
  const { state } = useApp()
  const { visible, remaining, showMore } = usePaged(standings, SPOTS_PER_PAGE)
  if (standings.length === 0) return null

  return (
    <section>
      <h2 className="font-display text-[22px] leading-tight">Munich’s favourites</h2>
      <p className="mt-1.5 text-[15px] text-muted">
        Ranked by how many visitors handed out a Kindl, not by crowd size, so a small gem can beat the big names. A spot
        needs {MIN_VISITS_TO_RANK} visits to be rated.
      </p>
      <ol className="mt-3 row-list">
        {visible.map((standing, index) => (
          <li key={standingKey(standing)}>
            <StandingRow
              standing={standing}
              rank={standing.ranked ? index + 1 : null}
              yourKindl={gaveKindl(state.communitySubmissions, standing.challenge.id, standing.spot.id)}
              onOpen={onOpenSpot}
            />
          </li>
        ))}
      </ol>
      {remaining > 0 && (
        <Button variant="secondary" size="cta" onClick={showMore} className="mt-4">
          Show {withCount(Math.min(remaining, SPOTS_PER_PAGE), 'more spot')}
        </Button>
      )}
    </section>
  )
}

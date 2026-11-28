import { useState, type ReactNode } from 'react'
import { Pictogram } from '@/components/Pictogram'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { offeredChallenges } from '@/state/selectors'
import { gaveKindl, MIN_VISITS_TO_RANK, rankSpots } from './leaderboard'
import { RankedSpotRow } from './RankedSpotRow'

const ALL = 'all'

export function Favourites() {
  const { state } = useApp()
  const [filter, setFilter] = useState(ALL)
  const challenges = offeredChallenges(state)
  const challengeIds = filter === ALL ? challenges.map((challenge) => challenge.id) : [filter]
  const ranked = rankSpots(state.communitySubmissions, challengeIds)
  const yourVotes = state.communitySubmissions.length

  return (
    <section className="space-y-4">
      <div>
        <h1 className="font-display text-[28px] leading-[1.1]">Munich’s favourites</h1>
        <p className="mt-2 text-[15px] text-muted">
          Ranked by how many visitors handed out a Kindl, not by crowd size, so a small gem can beat the big names. A
          spot needs {MIN_VISITS_TO_RANK} visits to show up.
        </p>
        {yourVotes > 0 && <p className="mt-1 text-sm text-muted">Your Wrapped votes are counted in.</p>}
      </div>

      <div
        role="group"
        aria-label="Filter by challenge"
        className="-mx-page flex gap-2 overflow-x-auto px-page pb-1 [scrollbar-width:none]"
      >
        <FilterChip pressed={filter === ALL} onClick={() => setFilter(ALL)}>
          All
        </FilterChip>
        {challenges.map((challenge) => (
          <FilterChip key={challenge.id} pressed={filter === challenge.id} onClick={() => setFilter(challenge.id)}>
            <Pictogram category={challenge.category} className="size-4" />
            {challenge.title}
          </FilterChip>
        ))}
      </div>

      {ranked.length > 0 ? (
        <ol className="row-list">
          {ranked.map((entry, index) => (
            <li key={`${entry.challengeId}:${entry.spot.id}`}>
              <RankedSpotRow
                rank={index + 1}
                entry={entry}
                yourKindl={gaveKindl(state.communitySubmissions, entry.challengeId, entry.spot.id)}
              />
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted">No spot here has {MIN_VISITS_TO_RANK} visits yet. Yours could be the first.</p>
      )}
    </section>
  )
}

function FilterChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'flex shrink-0 items-center gap-1.5 rounded-pill border px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors',
        pressed ? 'border-brand bg-brand text-on-brand' : 'border-subtle bg-surface text-foreground',
      )}
    >
      {children}
    </button>
  )
}

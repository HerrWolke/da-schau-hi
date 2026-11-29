import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { archivedChallenges, CURRENT_MONTH, getChallenge, type Challenge } from '@/data'
import { Button } from '@/components/ui/button'
import { ActiveFilters } from '@/features/explore/ActiveFilters'
import { Favourites } from '@/features/explore/Favourites'
import { FilterSheet } from '@/features/explore/FilterSheet'
import {
  challengeMatches,
  datedMonths,
  districtsOf,
  explorableChallenges,
  filterCount,
  isNarrowed,
  noFilters,
  premiseHasVibe,
  premiseMatchesSearch,
  searchText,
  standingMatches,
  vibesOf,
  type ExploreFilters,
} from '@/features/explore/filters'
import { MIN_VISITS_TO_RANK, spotStandings, type SpotStanding } from '@/features/explore/leaderboard'
import { PremiseList } from '@/features/explore/PremiseCard'
import { SearchBar } from '@/features/explore/SearchBar'
import { SpotSheet } from '@/features/explore/SpotSheet'
import { monthName } from '@/lib/format'
import { useApp } from '@/state/context'

export const Route = createFileRoute('/explore')({
  component: ExplorePage,
})

function ExplorePage() {
  const { state } = useApp()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<ExploreFilters>(noFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<SpotStanding | null>(null)
  const [spotOpen, setSpotOpen] = useState(false)

  const challenges = useMemo(() => explorableChallenges(), [])
  const standings = useMemo(
    () => spotStandings(state.communitySubmissions, challenges),
    [state.communitySubmissions, challenges],
  )
  const districts = useMemo(() => districtsOf(challenges), [challenges])
  const vibes = useMemo(() => vibesOf(challenges, standings), [challenges, standings])
  const months = datedMonths(challenges)

  const search = searchText(query)
  const narrowed = isNarrowed(filters, search)
  const focused = filters.premiseKey ? getChallenge(filters.premiseKey) : undefined
  const matching = standings.filter(
    (standing) => (standing.ranked || narrowed) && standingMatches(standing, filters, search),
  )
  const ratedOf = (challengeKey: string) =>
    standings.filter((standing) => standing.ranked && standing.challenge.key === challengeKey)

  let premises: Challenge[] = []
  if (focused) premises = [focused]
  else if (search || filters.vibes.length > 0) {
    premises = challenges.filter(
      (challenge) =>
        challengeMatches(challenge, filters) &&
        premiseHasVibe(challenge, filters.vibes) &&
        (!search || premiseMatchesSearch(challenge, search)) &&
        (filters.districts.length === 0 || matching.some((standing) => standing.challenge.key === challenge.key)),
    )
  }
  const resultsKey = JSON.stringify([search, filters])

  function openSpot(standing: SpotStanding) {
    setSelectedSpot(standing)
    setSpotOpen(true)
  }

  function openPremise(challengeKey: string) {
    setQuery('')
    setFilters({ ...noFilters, premiseKey: challengeKey })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-section">
      <h1 className="sr-only">Explore</h1>
      <div className="space-y-3">
        <SearchBar
          query={query}
          onQueryChange={setQuery}
          activeFilters={filterCount(filters)}
          onOpenFilters={() => setFiltersOpen(true)}
        />
        <ActiveFilters filters={filters} onFiltersChange={setFilters} />
      </div>

      {matching.length === 0 && premises.length === 0 ? (
        <div className="py-8 text-center">
          <p className="font-display text-lg">Nothing matches{query ? ` “${query.trim()}”` : ' these filters'}</p>
          <p className="mt-1 text-sm text-muted">Try a vibe like views or cafés, a district, or loosen the filters.</p>
          <Button
            variant="secondary"
            className="mt-4 h-10 px-4"
            onClick={() => {
              setQuery('')
              setFilters(noFilters)
            }}
          >
            Clear search and filters
          </Button>
        </div>
      ) : (
        <>
          <PremiseList
            key={`premises:${resultsKey}`}
            title={focused ? undefined : 'Challenges'}
            challenges={premises}
            ratedOf={ratedOf}
            focused={focused !== undefined}
            onOpenPremise={openPremise}
          />
          <Favourites
            key={`spots:${resultsKey}`}
            title={focused ? 'Ranked by Munich locals' : narrowed ? 'Spots' : 'Munich’s favourites'}
            intro={
              narrowed
                ? undefined
                : `Ranked by how many visitors handed one of their few Kindl to a spot, not by crowd size. A spot needs ${MIN_VISITS_TO_RANK} visits to be rated.`
            }
            standings={matching}
            showPremise={!focused}
            onOpenSpot={openSpot}
            onOpenPremise={openPremise}
          />
          {!narrowed && (
            <PremiseList
              title="Past challenges"
              intro={`Missed one? Bring it back for ${monthName(CURRENT_MONTH)}.`}
              challenges={archivedChallenges()}
              ratedOf={ratedOf}
              focused={false}
              onOpenPremise={openPremise}
            />
          )}
        </>
      )}

      <FilterSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        filters={filters}
        onFiltersChange={setFilters}
        districts={districts}
        vibes={vibes}
        monthBounds={{ min: months[0] ?? CURRENT_MONTH, max: CURRENT_MONTH }}
        resultCount={matching.length}
      />
      <SpotSheet standing={selectedSpot} open={spotOpen} onOpenChange={setSpotOpen} onOpenPremise={openPremise} />
    </div>
  )
}

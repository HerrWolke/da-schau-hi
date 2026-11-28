import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { archivedChallenges } from '@/data'
import { Button } from '@/components/ui/button'
import { ActiveFilters } from '@/features/explore/ActiveFilters'
import { Favourites } from '@/features/explore/Favourites'
import { FilterSheet } from '@/features/explore/FilterSheet'
import {
  challengeMatches,
  districtsOf,
  explorableChallenges,
  filterCount,
  noFilters,
  searchText,
  standingMatches,
} from '@/features/explore/filters'
import { spotStandings, type SpotStanding } from '@/features/explore/leaderboard'
import { PastChallenges } from '@/features/explore/PastChallenges'
import { SearchBar } from '@/features/explore/SearchBar'
import { SpotSheet } from '@/features/explore/SpotSheet'
import { useApp } from '@/state/context'
import { offeredChallenges } from '@/state/selectors'

export const Route = createFileRoute('/explore')({
  component: ExplorePage,
})

const RECOMMENDED_PER_CHALLENGE = 3

function ExplorePage() {
  const { state } = useApp()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(noFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<SpotStanding | null>(null)
  const [spotOpen, setSpotOpen] = useState(false)

  const challenges = useMemo(() => explorableChallenges(), [])
  const districts = useMemo(() => districtsOf(challenges), [challenges])
  const standings = useMemo(
    () => spotStandings(state.communitySubmissions, challenges),
    [state.communitySubmissions, challenges],
  )

  const search = searchText(query)
  const narrowed = search !== '' || filters.districts.length > 0
  const matching = standings.filter(
    (standing) => (standing.ranked || narrowed) && standingMatches(standing, filters, search),
  )

  const offeredIds = new Set(offeredChallenges(state).map((challenge) => challenge.id))
  const favourites = matching.filter((standing) => offeredIds.has(standing.challenge.id))
  const pastGroups = archivedChallenges()
    .filter((challenge) => challengeMatches(challenge, filters))
    .flatMap((challenge) => {
      const spots = matching.filter((standing) => standing.challenge.id === challenge.id)
      if (narrowed && spots.length === 0) return []
      return [{ challenge, recommended: spots.slice(0, RECOMMENDED_PER_CHALLENGE) }]
    })
  const resultsKey = JSON.stringify([search, filters])

  function openSpot(standing: SpotStanding) {
    setSelectedSpot(standing)
    setSpotOpen(true)
  }

  function clearAll() {
    setQuery('')
    setFilters(noFilters)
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

      {favourites.length === 0 && pastGroups.length === 0 ? (
        <div className="py-8 text-center">
          <p className="font-display text-lg">Nothing matches{query ? ` “${query.trim()}”` : ' these filters'}</p>
          <p className="mt-1 text-sm text-muted">Try another name or district, or loosen the filters.</p>
          <Button variant="secondary" className="mt-4 h-10 px-4" onClick={clearAll}>
            Clear search and filters
          </Button>
        </div>
      ) : (
        <>
          <Favourites key={`favourites:${resultsKey}`} standings={favourites} onOpenSpot={openSpot} />
          <PastChallenges
            key={`past:${resultsKey}`}
            groups={pastGroups}
            ranked={!narrowed}
            onOpenSpot={openSpot}
          />
        </>
      )}

      <FilterSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        filters={filters}
        onFiltersChange={setFilters}
        challenges={challenges}
        districts={districts}
        resultCount={matching.length}
      />
      <SpotSheet standing={selectedSpot} open={spotOpen} onOpenChange={setSpotOpen} />
    </div>
  )
}

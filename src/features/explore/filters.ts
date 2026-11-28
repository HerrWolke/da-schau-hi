import { archivedChallenges, availableChallenges, CURRENT_MONTH, type Challenge } from '@/data'
import type { SpotStanding } from './leaderboard'

export type Timeframe = 'month' | 'evergreen' | 'past'

export const timeframes: { id: Timeframe; label: string }[] = [
  { id: 'month', label: 'This month' },
  { id: 'evergreen', label: 'Evergreen' },
  { id: 'past', label: 'Past' },
]

export interface ExploreFilters {
  timeframes: Timeframe[]
  districts: string[]
  challengeIds: string[]
}

export const noFilters: ExploreFilters = { timeframes: [], districts: [], challengeIds: [] }

export function explorableChallenges(): Challenge[] {
  return [...availableChallenges(), ...archivedChallenges()]
}

export function districtsOf(challenges: Challenge[]): string[] {
  const districts = new Set(challenges.flatMap((challenge) => challenge.spots.map((spot) => spot.district)))
  return [...districts].sort((first, second) => first.localeCompare(second, 'de'))
}

export function timeframeOf(challenge: Challenge): Timeframe {
  if (challenge.month === 'evergreen') return 'evergreen'
  return challenge.month < CURRENT_MONTH ? 'past' : 'month'
}

export function filterCount(filters: ExploreFilters): number {
  return filters.timeframes.length + filters.districts.length + filters.challengeIds.length
}

export function toggled<Value>(selected: Value[], value: Value): Value[] {
  return selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]
}

const allows = <Value>(selected: Value[], value: Value) => selected.length === 0 || selected.includes(value)

export function challengeMatches(challenge: Challenge, filters: ExploreFilters): boolean {
  return allows(filters.timeframes, timeframeOf(challenge)) && allows(filters.challengeIds, challenge.id)
}

/** Lowercase without accents, so "schwanthalerhohe" finds "Schwanthalerhöhe". */
export function searchText(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export function standingMatches(standing: SpotStanding, filters: ExploreFilters, search: string): boolean {
  if (!challengeMatches(standing.challenge, filters) || !allows(filters.districts, standing.spot.district)) return false
  if (!search) return true
  return [standing.spot.name, standing.spot.district, standing.challenge.title].some((text) =>
    searchText(text).includes(search),
  )
}

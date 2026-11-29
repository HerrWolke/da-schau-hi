import { archivedChallenges, availableChallenges, type Challenge, type Season } from '@/data'
import type { SpotStanding } from './leaderboard'

export const seasons: { id: Season; label: string }[] = [
  { id: 'spring', label: 'Spring' },
  { id: 'summer', label: 'Summer' },
  { id: 'autumn', label: 'Autumn' },
  { id: 'winter', label: 'Winter' },
]

/** Also a data tag; the votes add spots that earn it on their own. */
export const HIDDEN_GEMS = 'Hidden Gems'

export interface ExploreFilters {
  seasons: Season[]
  /** "YYYY-MM", inclusive; empty for no bound. */
  fromMonth: string
  toMonth: string
  districts: string[]
  vibes: string[]
  /** A challenge tapped from a spot's tag: show its premise and only its spots. */
  premiseKey: string | null
}

export const noFilters: ExploreFilters = {
  seasons: [],
  fromMonth: '',
  toMonth: '',
  districts: [],
  vibes: [],
  premiseKey: null,
}

export function explorableChallenges(): Challenge[] {
  return [...availableChallenges(), ...archivedChallenges()]
}

export function districtsOf(challenges: Challenge[]): string[] {
  const districts = new Set(challenges.flatMap((challenge) => challenge.spots.map((spot) => spot.district)))
  return [...districts].sort((first, second) => first.localeCompare(second, 'de'))
}

/** Every tag used in the data, plus hidden gems once the votes reveal any. */
export function vibesOf(challenges: Challenge[], standings: SpotStanding[]): string[] {
  const tags = new Set(challenges.flatMap((challenge) => challenge.tags))
  if (standings.some((standing) => standing.hiddenGem)) tags.add(HIDDEN_GEMS)
  return [...tags].sort((first, second) => first.localeCompare(second, 'de'))
}

/** Months that dated challenges ran in, for the month range bounds. */
export function datedMonths(challenges: Challenge[]): string[] {
  return [...new Set(challenges.map((challenge) => challenge.month).filter((month) => month !== 'evergreen'))].sort()
}

export function seasonsOf(challenge: Challenge): Season[] {
  if (challenge.month === 'evergreen') return seasons.map((season) => season.id)
  return [challenge.season]
}

/** Sheet filters only; the premise focus shows as its own pill. */
export function filterCount(filters: ExploreFilters): number {
  const range = filters.fromMonth || filters.toMonth ? 1 : 0
  return filters.seasons.length + range + filters.districts.length + filters.vibes.length
}

export function isNarrowed(filters: ExploreFilters, search: string): boolean {
  return search !== '' || filterCount(filters) > 0 || filters.premiseKey !== null
}

export function toggled<Value>(selected: Value[], value: Value): Value[] {
  return selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]
}

const allowsAny = <Value>(selected: Value[], values: Value[]) =>
  selected.length === 0 || values.some((value) => selected.includes(value))

/** Evergreen challenges run every month, so any range includes them. */
function inMonthRange(challenge: Challenge, { fromMonth, toMonth }: ExploreFilters): boolean {
  if (challenge.month === 'evergreen') return true
  return (!fromMonth || challenge.month >= fromMonth) && (!toMonth || challenge.month <= toMonth)
}

export function challengeMatches(challenge: Challenge, filters: ExploreFilters): boolean {
  return (
    (filters.premiseKey === null || challenge.key === filters.premiseKey) &&
    allowsAny(filters.seasons, seasonsOf(challenge)) &&
    inMonthRange(challenge, filters)
  )
}

/** Lowercase without accents, so "cafe" finds "Cafés" and "schwanthalerhohe" finds "Schwanthalerhöhe". */
export function searchText(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

function premiseTexts(challenge: Challenge): string[] {
  return [challenge.title, challenge.subtitle, challenge.question, challenge.category, ...challenge.tags]
}

export function premiseMatchesSearch(challenge: Challenge, search: string): boolean {
  return premiseTexts(challenge).some((text) => searchText(text).includes(search))
}

function vibesOfStanding(standing: SpotStanding): string[] {
  const { tags } = standing.challenge
  return standing.hiddenGem ? [...tags, HIDDEN_GEMS] : tags
}

export function premiseHasVibe(challenge: Challenge, vibes: string[]): boolean {
  return allowsAny(vibes, challenge.tags)
}

export function standingMatches(standing: SpotStanding, filters: ExploreFilters, search: string): boolean {
  if (!challengeMatches(standing.challenge, filters)) return false
  if (filters.districts.length > 0 && !filters.districts.includes(standing.spot.district)) return false
  if (!allowsAny(filters.vibes, vibesOfStanding(standing))) return false
  if (!search) return true
  const spotTexts = [standing.spot.name, standing.spot.district, standing.spot.hint ?? '']
  return spotTexts.some((text) => searchText(text).includes(search)) || premiseMatchesSearch(standing.challenge, search)
}

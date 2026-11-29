import { CURRENT_MONTH, type Challenge, type CommunitySubmission } from '@/data'
import { isVersion1, migrateFromVersion1 } from './migrate'

export const PICKS_PER_MONTH = 3
export const MAX_IN_PROGRESS = 3
export const MONTHLY_GOAL = 3
export const ASSIGNED_SPOTS_PER_CHALLENGE = 5
const STORAGE_KEY = 'daschauhi:v1'

export interface ActivePick {
  challengeKey: string
  assignedSpotIds: string[]
}

export type VisitSource = 'gps' | 'manual' | 'demo'

export interface Visit {
  challengeKey: string
  spotId: string
  at: number
  source: VisitSource
  /** Compressed JPEG data URL, kept on the device. */
  photo?: string
  /** GPS visits only: time window inside the spot's radius, for matching gallery photos. */
  arrivedAt?: number
  leftAt?: number
}

export interface CheckInRequest {
  challengeKey: string
  spotId: string
  source: VisitSource
  arrivedAt?: number
}

export interface Discovery {
  bonusSpotId: string
  at: number
  kept: boolean
}

export interface KindlAward {
  challengeKey: string
  spotId: string
}

export interface WrappedResult {
  /** The recap month these votes were for. */
  month: string
  submittedAt: number
  kindls: KindlAward[]
}

export interface AppState {
  version: 2
  month: string
  picks: ActivePick[]
  visits: Visit[]
  discoveries: Discovery[]
  wrapped: WrappedResult | null
  /** Every vote sent from this phone, across months. */
  communitySubmissions: CommunitySubmission[]
  /** Past challenges brought back from the archive for this month. */
  activatedChallengeKeys: string[]
  /** New places from last month the user dropped from the Wrapped. */
  recapRemovedPlaceIds: string[]
}

export function initialState(): AppState {
  return {
    version: 2,
    month: CURRENT_MONTH,
    picks: [],
    visits: [],
    discoveries: [],
    wrapped: null,
    communitySubmissions: [],
    activatedChallengeKeys: [],
    recapRemovedPlaceIds: [],
  }
}

export function loadState(): AppState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return initialState()
    const raw: unknown = JSON.parse(stored)
    const current = isVersion1(raw) ? migrateFromVersion1(raw) : (raw as Partial<AppState>)
    const parsed = { ...initialState(), ...current }
    if (parsed.month === CURRENT_MONTH) return parsed
    return { ...initialState(), communitySubmissions: parsed.communitySubmissions }
  } catch {
    return initialState()
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    // Usually the storage quota (photos); the app keeps working in memory.
    console.warn('DaSchauHi: could not persist state', error)
  }
}

export function dealSpots(challenge: Challenge, count = ASSIGNED_SPOTS_PER_CHALLENGE): string[] {
  const spotIds = challenge.spots.map((spot) => spot.id)
  for (let index = spotIds.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[spotIds[index], spotIds[swapIndex]] = [spotIds[swapIndex], spotIds[index]]
  }
  return spotIds.slice(0, count)
}

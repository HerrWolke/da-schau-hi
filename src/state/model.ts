import { CURRENT_MONTH, type Challenge, type CommunitySubmission } from '@/data'

export const PICKS_PER_MONTH = 3
export const MAX_IN_PROGRESS = 3
export const MONTHLY_GOAL = 3
export const ASSIGNED_SPOTS_PER_CHALLENGE = 5
const STORAGE_KEY = 'daschauhi:v1'

export interface ActivePick {
  challengeId: string
  assignedSpotIds: string[]
}

export type VisitSource = 'gps' | 'manual' | 'demo'

export interface Visit {
  challengeId: string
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
  challengeId: string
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
  challengeId: string
  spotId: string
}

export interface WrappedResult {
  submittedAt: number
  kindls: KindlAward[]
}

export interface AppState {
  version: 1
  month: string
  picks: ActivePick[]
  visits: Visit[]
  discoveries: Discovery[]
  wrapped: WrappedResult | null
  /** Every vote sent from this phone, across months. */
  communitySubmissions: CommunitySubmission[]
  /** Past challenges brought back from the archive for this month. */
  activatedChallengeIds: string[]
}

export function initialState(): AppState {
  return {
    version: 1,
    month: CURRENT_MONTH,
    picks: [],
    visits: [],
    discoveries: [],
    wrapped: null,
    communitySubmissions: [],
    activatedChallengeIds: [],
  }
}

export function loadState(): AppState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return initialState()
    const parsed = { ...initialState(), ...(JSON.parse(stored) as Partial<AppState>) }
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

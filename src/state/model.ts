// App state shape, persistence and pure helpers. No React in here.
import { CURRENT_MONTH, getChallenge, type Challenge } from '@/data'

export const PICKS_PER_MONTH = 3
export const ASSIGNED_SPOTS_PER_CHALLENGE = 5
const STORAGE_KEY = 'umananda:v1'

/** A challenge the user picked this month, with the spots randomly dealt to them. */
export interface ActivePick {
  challengeId: string
  assignedSpotIds: string[]
}

export interface Visit {
  challengeId: string
  spotId: string
  at: number
  source: 'gps' | 'manual' | 'demo'
  /** Compressed JPEG data URL, stored on-device only. */
  photo?: string
}

/** A bonus spot (outside challenges) passively detected this month. */
export interface Discovery {
  bonusSpotId: string
  at: number
  kept: boolean
}

export interface AppState {
  version: 1
  month: string
  picks: ActivePick[]
  visits: Visit[]
  discoveries: Discovery[]
}

export function initialState(): AppState {
  return { version: 1, month: CURRENT_MONTH, picks: [], visits: [], discoveries: [] }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState()
    const parsed = { ...initialState(), ...(JSON.parse(raw) as Partial<AppState>) }
    // A new month starts fresh.
    return parsed.month === CURRENT_MONTH ? parsed : initialState()
  } catch {
    return initialState()
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (err) {
    // Quota exceeded (too many photos) or storage blocked: keep running in memory.
    console.warn('UmanandDa: could not persist state', err)
  }
}

/** Randomly deal `count` spot IDs from a challenge's pool (Fisher–Yates). */
export function dealSpots(challenge: Challenge, count = ASSIGNED_SPOTS_PER_CHALLENGE): string[] {
  const ids = challenge.spots.map((s) => s.id)
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids.slice(0, count)
}

// ── Selectors ────────────────────────────────────────────────────────────────

export interface ActiveChallenge {
  challenge: Challenge
  pick: ActivePick
  /** Unique spots visited in this challenge (assigned or extra pool). */
  visitedSpotIds: Set<string>
  completed: boolean
}

/** Picked challenges that still exist in challenges.json, with their progress. */
export function activeChallenges(state: AppState): ActiveChallenge[] {
  return state.picks.flatMap((pick) => {
    const challenge = getChallenge(pick.challengeId)
    if (!challenge) return []
    const visitedSpotIds = new Set(state.visits.filter((v) => v.challengeId === challenge.id).map((v) => v.spotId))
    return [{ challenge, pick, visitedSpotIds, completed: visitedSpotIds.size >= challenge.targetVisits }]
  })
}

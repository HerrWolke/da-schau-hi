// App state shape, persistence and pure helpers. No React in here.
import { availableChallenges, CURRENT_MONTH, getChallenge, type Challenge, type CommunitySubmission } from '@/data'

/** Most challenges you can pick at the start of a month (at least 1). */
export const PICKS_PER_MONTH = 3
/** Unfinished challenges you can run at once. Completing or dropping one frees a slot. */
export const MAX_IN_PROGRESS = 3
/** Challenges to complete per month. More than this counts as bonus. */
export const MONTHLY_GOAL = 3
export const ASSIGNED_SPOTS_PER_CHALLENGE = 5
const STORAGE_KEY = 'daschauhi:v1'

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
  /** GPS visits: when you entered the spot's radius, and when you left it again.
   *  Used to match gallery photos to the visit later. */
  arrivedAt?: number
  leftAt?: number
}

/** A bonus spot (outside challenges) passively detected this month. */
export interface Discovery {
  bonusSpotId: string
  at: number
  kept: boolean
}

/** Result of the month-end Kindl vote. */
export interface WrappedResult {
  submittedAt: number
  kindls: { challengeId: string; spotId: string }[]
}

export interface AppState {
  version: 1
  month: string
  picks: ActivePick[]
  visits: Visit[]
  discoveries: Discovery[]
  /** This month's Kindl vote, once sent. */
  wrapped: WrappedResult | null
  /** Anonymous votes sent from this phone (all months); merged into the community leaderboard. */
  communitySubmissions: CommunitySubmission[]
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
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState()
    const parsed = { ...initialState(), ...(JSON.parse(raw) as Partial<AppState>) }
    // A new month starts fresh, but community votes already sent stay counted.
    return parsed.month === CURRENT_MONTH
      ? parsed
      : { ...initialState(), communitySubmissions: parsed.communitySubmissions }
  } catch {
    return initialState()
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (err) {
    // Quota exceeded (too many photos) or storage blocked: keep running in memory.
    console.warn('DaSchauHi: could not persist state', err)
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
  /** When the visit that completed it was logged. */
  completedAt?: number
}

/** Picked challenges that still exist in challenges.json, with their progress. */
export function activeChallenges(state: AppState): ActiveChallenge[] {
  return state.picks.flatMap((pick) => {
    const challenge = getChallenge(pick.challengeId)
    if (!challenge) return []
    const visits = state.visits.filter((v) => v.challengeId === challenge.id).sort((a, b) => a.at - b.at)
    const visitedSpotIds = new Set(visits.map((v) => v.spotId))
    const completed = visitedSpotIds.size >= challenge.targetVisits
    const completedAt = completed ? visits[challenge.targetVisits - 1].at : undefined
    return [{ challenge, pick, visitedSpotIds, completed, completedAt }]
  })
}

/** One-line progress text for a challenge, e.g. "2 more visits to go". */
export function challengeStatus(count: number, target: number): string {
  if (count >= target) {
    const extra = count - target
    return extra > 0 ? `Complete, plus ${extra} extra ${extra === 1 ? 'visit' : 'visits'}` : 'Complete'
  }
  if (count === 0) return `Visit ${target} spots to complete`
  const left = target - count
  return `${left} more ${left === 1 ? 'visit' : 'visits'} to go`
}

/** Challenges available this month that you haven't picked up yet. */
export function pickableChallenges(state: AppState): Challenge[] {
  const picked = new Set(state.picks.map((p) => p.challengeId))
  return availableChallenges().filter((c) => !picked.has(c.id))
}

/** True when a slot is free (fewer than MAX_IN_PROGRESS unfinished) and something is left to pick. */
export function canPickUpMore(state: AppState): boolean {
  const inProgress = activeChallenges(state).filter((a) => !a.completed).length
  return state.picks.length > 0 && inProgress < MAX_IN_PROGRESS && pickableChallenges(state).length > 0
}

/** Münchner Kindl tokens for a challenge: 1 per 3 visited spots, at least 1 once you've visited any. */
export function kindlTokens(visitedCount: number): number {
  return visitedCount > 0 ? Math.max(1, Math.floor(visitedCount / 3)) : 0
}

/**
 * Tally-ring groups for the monthly goal: completed challenges first (full),
 * then unfinished ones (partial), padded with empty slots up to MONTHLY_GOAL.
 */
export function goalRingGroups(active: ActiveChallenge[]): { total: number; filled: number }[] {
  const completed = active.filter((a) => a.completed)
  const inProgress = active.filter((a) => !a.completed)
  const groups = [
    ...completed.map((a) => ({ total: a.challenge.targetVisits, filled: a.challenge.targetVisits })),
    ...inProgress.map((a) => ({ total: a.challenge.targetVisits, filled: a.visitedSpotIds.size })),
  ]
  while (groups.length < MONTHLY_GOAL) groups.push({ total: 3, filled: 0 }) // empty goal slot
  return groups
}

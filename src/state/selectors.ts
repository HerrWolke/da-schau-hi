import { archivedChallenges, availableChallenges, getChallenge, type Challenge } from '@/data'
import { withCount } from '@/lib/format'
import { MAX_IN_PROGRESS, MONTHLY_GOAL, type ActivePick, type AppState, type Visit } from './model'

export interface ActiveChallenge {
  challenge: Challenge
  pick: ActivePick
  visitedSpotIds: Set<string>
  completed: boolean
  completedAt?: number
}

/** Progress of each picked challenge from the visits logged for it. */
export function challengeProgress(picks: ActivePick[], allVisits: Visit[]): ActiveChallenge[] {
  return picks.flatMap((pick) => {
    const challenge = getChallenge(pick.challengeKey)
    if (!challenge) return []
    const visits = allVisits
      .filter((visit) => visit.challengeKey === challenge.key)
      .sort((earlier, later) => earlier.at - later.at)
    const visitedSpotIds = new Set(visits.map((visit) => visit.spotId))
    const completed = visitedSpotIds.size >= challenge.targetVisits
    const completedAt = completed ? visits[challenge.targetVisits - 1].at : undefined
    return [{ challenge, pick, visitedSpotIds, completed, completedAt }]
  })
}

export function activeChallenges(state: AppState): ActiveChallenge[] {
  return challengeProgress(state.picks, state.visits)
}

export function findActiveChallenge(state: AppState, challengeKey: string): ActiveChallenge | undefined {
  return activeChallenges(state).find((active) => active.challenge.key === challengeKey)
}

export function challengeStatus(visitedCount: number, target: number): string {
  if (visitedCount >= target) {
    const extra = visitedCount - target
    return extra > 0 ? `Complete, plus ${withCount(extra, 'extra visit')}` : 'Complete'
  }
  if (visitedCount === 0) return `Visit ${target} spots to complete`
  return `${withCount(target - visitedCount, 'more visit')} to go`
}

export function offeredChallenges(state: AppState): Challenge[] {
  const activated = archivedChallenges().filter((challenge) => state.activatedChallengeKeys.includes(challenge.key))
  return [...availableChallenges(), ...activated]
}

export function pickableChallenges(state: AppState): Challenge[] {
  const picked = new Set(state.picks.map((pick) => pick.challengeKey))
  return offeredChallenges(state).filter((challenge) => !picked.has(challenge.key))
}

/** Onboarding is over and fewer than the maximum challenges are still unfinished. */
export function hasFreeSlot(state: AppState): boolean {
  const inProgress = activeChallenges(state).filter((active) => !active.completed).length
  return state.picks.length > 0 && inProgress < MAX_IN_PROGRESS
}

export function canPickUpMore(state: AppState): boolean {
  return hasFreeSlot(state) && pickableChallenges(state).length > 0
}

export function kindlTokens(visitedCount: number): number {
  return visitedCount > 0 ? Math.max(1, Math.floor(visitedCount / 3)) : 0
}

/** Completed challenges first (full), then unfinished ones, padded with empty slots up to the goal. */
export function goalRingGroups(active: ActiveChallenge[]): { total: number; filled: number }[] {
  const completed = active.filter((entry) => entry.completed)
  const inProgress = active.filter((entry) => !entry.completed)
  const groups = [
    ...completed.map(({ challenge }) => ({ total: challenge.targetVisits, filled: challenge.targetVisits })),
    ...inProgress.map(({ challenge, visitedSpotIds }) => ({ total: challenge.targetVisits, filled: visitedSpotIds.size })),
  ]
  while (groups.length < MONTHLY_GOAL) groups.push({ total: 3, filled: 0 })
  return groups
}

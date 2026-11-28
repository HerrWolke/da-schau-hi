// Typed access to the JSON content. UI code imports from here, never from the JSON directly.
import challengesJson from './challenges.json'
import bonusSpotsJson from './bonusSpots.json'
import achievementsJson from './achievements.json'
import communityVotesJson from './communityVotes.json'
import type { AchievementsFile, BonusSpot, Challenge, CommunityVote, Spot } from './types'

export type * from './types'

/** The month the app is currently running ("YYYY-MM"). */
export const CURRENT_MONTH = '2026-12'

export const challenges = challengesJson as Challenge[]
export const bonusSpots = bonusSpotsJson as BonusSpot[]
export const badges = (achievementsJson as AchievementsFile).badges
export const seedHistory = (achievementsJson as AchievementsFile).seedHistory
export const communitySeed = communityVotesJson as CommunityVote[]

export function getChallenge(id: string): Challenge | undefined {
  return challenges.find((c) => c.id === id)
}

export function getSpot(challengeId: string, spotId: string): Spot | undefined {
  return getChallenge(challengeId)?.spots.find((s) => s.id === spotId)
}

/** Challenges you can pick this month: ones for this month plus evergreen ones. */
export function availableChallenges(month = CURRENT_MONTH): Challenge[] {
  return challenges.filter((c) => c.month === month || c.month === 'evergreen')
}

/** Challenges from earlier months, newest first. */
export function archivedChallenges(month = CURRENT_MONTH): Challenge[] {
  return challenges
    .filter((c) => c.month !== 'evergreen' && c.month < month)
    .sort((a, b) => b.month.localeCompare(a.month))
}

/** "2026-12" → "Dec 2026" */
export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

/** "2026-12" → "December" */
export function monthName(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long' })
}

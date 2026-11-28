import achievementsJson from './achievements.json'
import bonusSpotsJson from './bonusSpots.json'
import challengesJson from './challenges.json'
import communityVotesJson from './communityVotes.json'
import type { AchievementsFile, BonusSpot, Challenge, CommunityVote, Spot } from './types'

export type * from './types'

export const CURRENT_MONTH = '2026-12'

export const challenges = challengesJson as Challenge[]
export const bonusSpots = bonusSpotsJson as BonusSpot[]
export const badges = (achievementsJson as AchievementsFile).badges
export const seedHistory = (achievementsJson as AchievementsFile).seedHistory
export const communitySeed = communityVotesJson as CommunityVote[]

export function getChallenge(id: string): Challenge | undefined {
  return challenges.find((challenge) => challenge.id === id)
}

export function getSpot(challengeId: string, spotId: string): Spot | undefined {
  return getChallenge(challengeId)?.spots.find((spot) => spot.id === spotId)
}

export function getBonusSpot(id: string): BonusSpot | undefined {
  return bonusSpots.find((spot) => spot.id === id)
}

export function availableChallenges(month = CURRENT_MONTH): Challenge[] {
  return challenges.filter((challenge) => challenge.month === month || challenge.month === 'evergreen')
}

export function archivedChallenges(month = CURRENT_MONTH): Challenge[] {
  return challenges
    .filter((challenge) => challenge.month !== 'evergreen' && challenge.month < month)
    .sort((newer, older) => older.month.localeCompare(newer.month))
}

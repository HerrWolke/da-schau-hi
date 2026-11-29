import achievementsJson from './achievements.json'
import bonusSpotsJson from './bonusSpots.json'
import challengesJson from './challenges.json'
import communityVotesJson from './communityVotes.json'
import recapJson from './recap.json'
import type { AchievementsFile, BonusSpot, Challenge, ChallengeData, CommunityVote, RecapSeed, Spot } from './types'

export type * from './types'

export const CURRENT_MONTH = '2026-12'

export const challengeKey = ({ id, month }: Pick<ChallengeData, 'id' | 'month'>) => `${id}:${month}`

export const challenges: Challenge[] = (challengesJson as ChallengeData[]).map((challenge) => ({
  ...challenge,
  key: challengeKey(challenge),
}))
export const bonusSpots = bonusSpotsJson as BonusSpot[]
export const badges = (achievementsJson as AchievementsFile).badges
export const seedHistory = (achievementsJson as AchievementsFile).seedHistory
export const communitySeed = communityVotesJson as CommunityVote[]
export const recapSeed = recapJson as RecapSeed

export function getChallenge(key: string): Challenge | undefined {
  return challenges.find((challenge) => challenge.key === key)
}

export function getSpot(challengeKey: string, spotId: string): Spot | undefined {
  return getChallenge(challengeKey)?.spots.find((spot) => spot.id === spotId)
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

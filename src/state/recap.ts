import { getBonusSpot, getSpot, recapSeed, type BonusSpot } from '@/data'
import type { AppState, Visit, WrappedResult } from './model'
import { challengeProgress, type ActiveChallenge } from './selectors'

export interface RecapPlace {
  bonusSpotId: string
  at: number
  kept: boolean
  spot: BonusSpot
}

/** Last month, as the Month-End Wrapped shows it. */
export interface Recap {
  month: string
  challenges: ActiveChallenge[]
  visits: Visit[]
  places: RecapPlace[]
}

const visits: Visit[] = recapSeed.visits
  .filter((visit) => getSpot(visit.challengeKey, visit.spotId))
  .map(({ challengeKey, spotId, arrivedAt, leftAt }) => ({
    challengeKey,
    spotId,
    source: 'gps',
    at: Date.parse(arrivedAt),
    arrivedAt: Date.parse(arrivedAt),
    leftAt: Date.parse(leftAt),
  }))

/** Every challenge with a visit last month counts as picked. */
const picks = [...new Set(visits.map((visit) => visit.challengeKey))].map((challengeKey) => ({
  challengeKey,
  assignedSpotIds: visits.filter((visit) => visit.challengeKey === challengeKey).map((visit) => visit.spotId),
}))

const challenges = challengeProgress(picks, visits)

/** The Kindl votes sent for this recap month; results from earlier months don't count. */
export function recapResult(state: AppState): WrappedResult | null {
  return state.wrapped?.month === recapSeed.month ? state.wrapped : null
}

export const recapChallengeKeys = new Set(challenges.map((entry) => entry.challenge.key))

export function recapOf(state: AppState): Recap {
  return {
    month: recapSeed.month,
    challenges,
    visits,
    places: recapSeed.places.flatMap(({ bonusSpotId, at }) => {
      const spot = getBonusSpot(bonusSpotId)
      return spot ? [{ bonusSpotId, at: Date.parse(at), kept: !state.recapRemovedPlaceIds.includes(bonusSpotId), spot }] : []
    }),
  }
}

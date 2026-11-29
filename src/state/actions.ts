import { archivedChallenges, getChallenge } from '@/data'
import { dealSpots, type AppState, type CheckInRequest, type KindlAward } from './model'
import { recapChallengeKeys, recapOf, recapResult } from './recap'
import { canPickUpMore } from './selectors'

export function startMonth(state: AppState, challengeIds: string[]): AppState {
  const picks = challengeIds.flatMap((challengeKey) => {
    const challenge = getChallenge(challengeKey)
    return challenge ? [{ challengeKey, assignedSpotIds: dealSpots(challenge) }] : []
  })
  return { ...state, picks }
}

export function addChallenge(state: AppState, challengeKey: string): AppState {
  const challenge = getChallenge(challengeKey)
  const alreadyPicked = state.picks.some((pick) => pick.challengeKey === challengeKey)
  if (!challenge || alreadyPicked || !canPickUpMore(state)) return state
  return { ...state, picks: [...state.picks, { challengeKey, assignedSpotIds: dealSpots(challenge) }] }
}

export function dropChallenge(state: AppState, challengeKey: string): AppState {
  return {
    ...state,
    picks: state.picks.filter((pick) => pick.challengeKey !== challengeKey),
    visits: state.visits.filter((visit) => visit.challengeKey !== challengeKey),
  }
}

export function logVisit(state: AppState, request: CheckInRequest & { photo?: string }): AppState {
  const { challengeKey, spotId, source, photo, arrivedAt } = request
  const isActive = state.picks.some((pick) => pick.challengeKey === challengeKey)
  const alreadyVisited = state.visits.some((visit) => visit.challengeKey === challengeKey && visit.spotId === spotId)
  if (!isActive || alreadyVisited) return state
  return { ...state, visits: [...state.visits, { challengeKey, spotId, source, photo, arrivedAt, at: Date.now() }] }
}

export function markLeft(state: AppState, challengeKey: string, spotId: string, leftAt: number): AppState {
  const index = state.visits.findIndex(
    (visit) => visit.challengeKey === challengeKey && visit.spotId === spotId && visit.arrivedAt && !visit.leftAt,
  )
  if (index < 0) return state
  const visits = [...state.visits]
  visits[index] = { ...visits[index], leftAt }
  return { ...state, visits }
}

export function logDiscovery(state: AppState, bonusSpotId: string): AppState {
  if (state.discoveries.some((discovery) => discovery.bonusSpotId === bonusSpotId)) return state
  return { ...state, discoveries: [...state.discoveries, { bonusSpotId, at: Date.now(), kept: true }] }
}

export function toggleRecapPlace(state: AppState, bonusSpotId: string): AppState {
  const removed = state.recapRemovedPlaceIds.includes(bonusSpotId)
  return {
    ...state,
    recapRemovedPlaceIds: removed
      ? state.recapRemovedPlaceIds.filter((id) => id !== bonusSpotId)
      : [...state.recapRemovedPlaceIds, bonusSpotId],
  }
}

/** One anonymous record per spot visited last month, sent once from the Wrapped. */
export function submitKindls(state: AppState, kindls: KindlAward[]): AppState {
  if (recapResult(state)) return state
  const awarded = new Set(kindls.map((award) => `${award.challengeKey}:${award.spotId}`))
  const submissions = recapOf(state).challenges.flatMap(({ challenge, visitedSpotIds }) =>
    [...visitedSpotIds].map((spotId) => ({
      challengeKey: challenge.key,
      spotId,
      gotKindl: awarded.has(`${challenge.key}:${spotId}`),
    })),
  )
  return {
    ...state,
    wrapped: { month: recapOf(state).month, submittedAt: Date.now(), kindls },
    communitySubmissions: [...state.communitySubmissions, ...submissions],
  }
}

/** Demo rehearsals: forget the votes and the anonymous records they sent, so the Wrapped can be voted again. */
export function redoWrapped(state: AppState): AppState {
  return {
    ...state,
    wrapped: null,
    communitySubmissions: state.communitySubmissions.filter((submission) => !recapChallengeKeys.has(submission.challengeKey)),
  }
}

export function activateChallenge(state: AppState, challengeKey: string): AppState {
  const isArchived = archivedChallenges().some((challenge) => challenge.key === challengeKey)
  if (!isArchived || state.activatedChallengeKeys.includes(challengeKey)) return state
  return { ...state, activatedChallengeKeys: [...state.activatedChallengeKeys, challengeKey] }
}

import { archivedChallenges, getChallenge } from '@/data'
import { dealSpots, type AppState, type CheckInRequest, type KindlAward } from './model'
import { activeChallenges, canPickUpMore } from './selectors'

export function startMonth(state: AppState, challengeIds: string[]): AppState {
  const picks = challengeIds.flatMap((challengeId) => {
    const challenge = getChallenge(challengeId)
    return challenge ? [{ challengeId, assignedSpotIds: dealSpots(challenge) }] : []
  })
  return { ...state, picks }
}

export function addChallenge(state: AppState, challengeId: string): AppState {
  const challenge = getChallenge(challengeId)
  const alreadyPicked = state.picks.some((pick) => pick.challengeId === challengeId)
  if (!challenge || alreadyPicked || !canPickUpMore(state)) return state
  return { ...state, picks: [...state.picks, { challengeId, assignedSpotIds: dealSpots(challenge) }] }
}

export function dropChallenge(state: AppState, challengeId: string): AppState {
  return {
    ...state,
    picks: state.picks.filter((pick) => pick.challengeId !== challengeId),
    visits: state.visits.filter((visit) => visit.challengeId !== challengeId),
  }
}

export function logVisit(state: AppState, request: CheckInRequest & { photo?: string }): AppState {
  const { challengeId, spotId, source, photo, arrivedAt } = request
  const isActive = state.picks.some((pick) => pick.challengeId === challengeId)
  const alreadyVisited = state.visits.some((visit) => visit.challengeId === challengeId && visit.spotId === spotId)
  if (!isActive || alreadyVisited) return state
  return { ...state, visits: [...state.visits, { challengeId, spotId, source, photo, arrivedAt, at: Date.now() }] }
}

export function markLeft(state: AppState, challengeId: string, spotId: string, leftAt: number): AppState {
  const index = state.visits.findIndex(
    (visit) => visit.challengeId === challengeId && visit.spotId === spotId && visit.arrivedAt && !visit.leftAt,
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

export function toggleDiscoveryKept(state: AppState, bonusSpotId: string): AppState {
  return {
    ...state,
    discoveries: state.discoveries.map((discovery) =>
      discovery.bonusSpotId === bonusSpotId ? { ...discovery, kept: !discovery.kept } : discovery,
    ),
  }
}

/** One anonymous record per visited spot, once per month. */
export function submitKindls(state: AppState, kindls: KindlAward[]): AppState {
  if (state.wrapped) return state
  const awarded = new Set(kindls.map((award) => `${award.challengeId}:${award.spotId}`))
  const submissions = activeChallenges(state).flatMap(({ challenge, visitedSpotIds }) =>
    [...visitedSpotIds].map((spotId) => ({
      challengeId: challenge.id,
      spotId,
      gotKindl: awarded.has(`${challenge.id}:${spotId}`),
    })),
  )
  return {
    ...state,
    wrapped: { submittedAt: Date.now(), kindls },
    communitySubmissions: [...state.communitySubmissions, ...submissions],
  }
}

export function activateChallenge(state: AppState, challengeId: string): AppState {
  const isArchived = archivedChallenges().some((challenge) => challenge.id === challengeId)
  if (!isArchived || state.activatedChallengeIds.includes(challengeId)) return state
  return { ...state, activatedChallengeIds: [...state.activatedChallengeIds, challengeId] }
}

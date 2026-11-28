import { getChallenge, getSpot, type Challenge, type Spot } from '@/data'
import type { AppState } from '@/state/model'
import type { VisitPhoto } from './useVisitPhotos'

export interface TopSpot {
  key: string
  spot: Spot
  challenge: Challenge
  gotKindl: boolean
  photoCount: number
  visitedAt: number
}

/** Spots that got the user's Kindl first, then the ones they photographed most, then earliest visits. */
export function topSpots(state: AppState, photos: VisitPhoto[], limit: number): TopSpot[] {
  const kindls = new Set(state.wrapped?.kindls.map((award) => `${award.challengeId}:${award.spotId}`))
  return state.visits
    .flatMap((visit) => {
      const challenge = getChallenge(visit.challengeId)
      const spot = getSpot(visit.challengeId, visit.spotId)
      if (!challenge || !spot) return []
      const key = `${visit.challengeId}:${visit.spotId}`
      const photoCount = photos.filter((photo) => photo.challengeId === visit.challengeId && photo.spotId === visit.spotId).length
      return [{ key, spot, challenge, gotKindl: kindls.has(key), photoCount, visitedAt: visit.at }]
    })
    .sort(
      (first, second) =>
        Number(second.gotKindl) - Number(first.gotKindl) ||
        second.photoCount - first.photoCount ||
        first.visitedAt - second.visitedAt,
    )
    .slice(0, limit)
}

import { getChallenge, getSpot, type Challenge, type Spot } from '@/data'
import type { KindlAward, Visit } from '@/state/model'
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
export function topSpots(visits: Visit[], awards: KindlAward[], photos: VisitPhoto[], limit: number): TopSpot[] {
  const kindls = new Set(awards.map((award) => `${award.challengeKey}:${award.spotId}`))
  return visits
    .flatMap((visit) => {
      const challenge = getChallenge(visit.challengeKey)
      const spot = getSpot(visit.challengeKey, visit.spotId)
      if (!challenge || !spot) return []
      const key = `${visit.challengeKey}:${visit.spotId}`
      const photoCount = photos.filter((photo) => photo.challengeKey === visit.challengeKey && photo.spotId === visit.spotId).length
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

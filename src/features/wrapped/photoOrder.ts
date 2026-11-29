import type { ActiveChallenge } from '@/state/selectors'
import type { VisitPhoto } from './useVisitPhotos'

/** Grouped like the Kindl slide: by challenge, then by spot, then by time taken. */
export function inRecapOrder(photos: VisitPhoto[], challenges: ActiveChallenge[]): VisitPhoto[] {
  const challengeIndex = new Map(challenges.map((entry, index) => [entry.challenge.key, index]))
  const rankOf = (photo: VisitPhoto) => {
    const index = challengeIndex.get(photo.challengeKey)
    if (index === undefined) return [Infinity, Infinity]
    return [index, challenges[index].challenge.spots.findIndex((spot) => spot.id === photo.spotId)]
  }
  return [...photos].sort((first, second) => {
    const [firstChallenge, firstSpot] = rankOf(first)
    const [secondChallenge, secondSpot] = rankOf(second)
    return firstChallenge - secondChallenge || firstSpot - secondSpot || first.takenAt - second.takenAt
  })
}

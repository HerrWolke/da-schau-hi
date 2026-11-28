import { communitySeed, getSpot, type CommunityVote, type CommunitySubmission, type Spot } from '@/data'

export const MIN_VISITS_TO_RANK = 5

export interface RankedSpot {
  challengeId: string
  spot: Spot
  totalVisits: number
  kindls: number
  kindlShare: number
}

const spotKey = (challengeId: string, spotId: string) => `${challengeId}:${spotId}`

/** Seed totals plus every anonymous Wrapped vote sent from this phone. */
function communityTotals(submissions: CommunitySubmission[]): CommunityVote[] {
  const totals = new Map(communitySeed.map((vote) => [spotKey(vote.challengeId, vote.spotId), { ...vote }]))
  for (const { challengeId, spotId, gotKindl } of submissions) {
    const key = spotKey(challengeId, spotId)
    const total = totals.get(key) ?? { challengeId, spotId, totalVisits: 0, kindls: 0 }
    total.totalVisits += 1
    if (gotKindl) total.kindls += 1
    totals.set(key, total)
  }
  return [...totals.values()]
}

/** Ranked by the share of visits that earned a Kindl, so small gems can beat the crowded classics. */
export function rankSpots(submissions: CommunitySubmission[], challengeIds: string[]): RankedSpot[] {
  return communityTotals(submissions)
    .filter((total) => challengeIds.includes(total.challengeId) && total.totalVisits >= MIN_VISITS_TO_RANK)
    .flatMap((total) => {
      const spot = getSpot(total.challengeId, total.spotId)
      if (!spot) return []
      return [{ ...total, spot, kindlShare: total.kindls / total.totalVisits }]
    })
    .sort((first, second) => second.kindlShare - first.kindlShare || second.totalVisits - first.totalVisits)
}

export function gaveKindl(submissions: CommunitySubmission[], challengeId: string, spotId: string): boolean {
  return submissions.some(
    (submission) => submission.gotKindl && submission.challengeId === challengeId && submission.spotId === spotId,
  )
}

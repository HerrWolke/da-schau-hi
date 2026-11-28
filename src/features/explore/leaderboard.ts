import {
  communitySeed,
  type Challenge,
  type CommunitySubmission,
  type CommunityVote,
  type Spot,
} from '@/data'

export const MIN_VISITS_TO_RANK = 5

export interface SpotStanding {
  challenge: Challenge
  spot: Spot
  totalVisits: number
  kindls: number
  kindlShare: number
  ranked: boolean
}

const spotKey = (challengeId: string, spotId: string) => `${challengeId}:${spotId}`

export const standingKey = (standing: SpotStanding) => spotKey(standing.challenge.id, standing.spot.id)

/** Seed totals plus every anonymous Wrapped vote sent from this phone. */
function communityTotals(submissions: CommunitySubmission[]): Map<string, CommunityVote> {
  const totals = new Map(communitySeed.map((vote) => [spotKey(vote.challengeId, vote.spotId), { ...vote }]))
  for (const { challengeId, spotId, gotKindl } of submissions) {
    const key = spotKey(challengeId, spotId)
    const total = totals.get(key) ?? { challengeId, spotId, totalVisits: 0, kindls: 0 }
    total.totalVisits += 1
    if (gotKindl) total.kindls += 1
    totals.set(key, total)
  }
  return totals
}

function byStanding(first: SpotStanding, second: SpotStanding): number {
  if (first.ranked !== second.ranked) return first.ranked ? -1 : 1
  const shareDifference = first.ranked ? second.kindlShare - first.kindlShare : 0
  return shareDifference || second.totalVisits - first.totalVisits
}

/** Rated spots first, by the share of visits that earned a Kindl, so small gems can beat the crowded classics. */
export function spotStandings(submissions: CommunitySubmission[], challenges: Challenge[]): SpotStanding[] {
  const totals = communityTotals(submissions)
  return challenges
    .flatMap((challenge) =>
      challenge.spots.map((spot) => {
        const total = totals.get(spotKey(challenge.id, spot.id))
        const totalVisits = total?.totalVisits ?? 0
        const kindls = total?.kindls ?? 0
        return {
          challenge,
          spot,
          totalVisits,
          kindls,
          kindlShare: totalVisits > 0 ? kindls / totalVisits : 0,
          ranked: totalVisits >= MIN_VISITS_TO_RANK,
        }
      }),
    )
    .sort(byStanding)
}

export function gaveKindl(submissions: CommunitySubmission[], challengeId: string, spotId: string): boolean {
  return submissions.some(
    (submission) => submission.gotKindl && submission.challengeId === challengeId && submission.spotId === spotId,
  )
}

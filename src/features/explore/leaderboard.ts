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
  /** Position among the rated spots of the same challenge. */
  premiseRank?: number
  /** Rated, fewer visitors than most, yet a higher Kindl share than most. */
  hiddenGem: boolean
}

const spotKey = (challengeKey: string, spotId: string) => `${challengeKey}:${spotId}`

export const standingKey = (standing: SpotStanding) => spotKey(standing.challenge.key, standing.spot.id)

/** Seed totals plus every anonymous Wrapped vote sent from this phone. */
function communityTotals(submissions: CommunitySubmission[]): Map<string, CommunityVote> {
  const totals = new Map(communitySeed.map((vote) => [spotKey(vote.challengeKey, vote.spotId), { ...vote }]))
  for (const { challengeKey, spotId, gotKindl } of submissions) {
    const key = spotKey(challengeKey, spotId)
    const total = totals.get(key) ?? { challengeKey, spotId, totalVisits: 0, kindls: 0 }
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

const median = (values: number[]) => {
  const sorted = [...values].sort((first, second) => first - second)
  return sorted[Math.floor(sorted.length / 2)] ?? 0
}

/** Rated spots first, by the share of visits that earned a Kindl, so small gems can beat the crowded classics. */
export function spotStandings(submissions: CommunitySubmission[], challenges: Challenge[]): SpotStanding[] {
  const totals = communityTotals(submissions)
  const standings: SpotStanding[] = challenges
    .flatMap((challenge) =>
      challenge.spots.map((spot) => {
        const total = totals.get(spotKey(challenge.key, spot.id))
        const totalVisits = total?.totalVisits ?? 0
        const kindls = total?.kindls ?? 0
        return {
          challenge,
          spot,
          totalVisits,
          kindls,
          kindlShare: totalVisits > 0 ? kindls / totalVisits : 0,
          ranked: totalVisits >= MIN_VISITS_TO_RANK,
          hiddenGem: false,
        }
      }),
    )
    .sort(byStanding)

  const rated = standings.filter((standing) => standing.ranked)
  const typicalVisits = median(rated.map((standing) => standing.totalVisits))
  const typicalShare = median(rated.map((standing) => standing.kindlShare))
  const ratedPerChallenge = new Map<string, number>()
  for (const standing of rated) {
    const rank = (ratedPerChallenge.get(standing.challenge.key) ?? 0) + 1
    ratedPerChallenge.set(standing.challenge.key, rank)
    standing.premiseRank = rank
    standing.hiddenGem = standing.totalVisits < typicalVisits && standing.kindlShare >= typicalShare
  }
  return standings
}

export function gaveKindl(submissions: CommunitySubmission[], challengeKey: string, spotId: string): boolean {
  return submissions.some(
    (submission) => submission.gotKindl && submission.challengeKey === challengeKey && submission.spotId === spotId,
  )
}

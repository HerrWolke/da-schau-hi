import { pluralWord } from '@/lib/format'
import type { SpotStanding } from './leaderboard'

/** Votes as a count of people, never a bare percentage: 35% reads as a bad score, but it's a top result. */
export function kindlVotesCopy({ kindls, totalVisits }: SpotStanding): string {
  return `${kindls} Kindl ${pluralWord(kindls, 'vote')} from ${totalVisits} ${pluralWord(totalVisits, 'visitor')}`
}

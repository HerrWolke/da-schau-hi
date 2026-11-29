import { CURRENT_MONTH, seedHistory, type Achievement, type AchievementMetric } from '@/data'
import type { TallyGroup } from '@/components/TallyRing'
import { shiftMonth } from '@/lib/format'
import type { AppState } from '@/state/model'
import { recapOf, recapResult } from '@/state/recap'
import { activeChallenges } from '@/state/selectors'

export type LifetimeMetrics = Record<AchievementMetric, number> & { totalVisits: number }

/** Month → challenges completed, oldest first, including the running month. */
function completedByMonth(state: AppState): Map<string, number> {
  const completedThisMonth = activeChallenges(state).filter((entry) => entry.completed).length
  const byMonth = new Map(
    [...seedHistory].sort((older, newer) => older.month.localeCompare(newer.month)).map((past) => [past.month, past.completed.length]),
  )
  const recap = recapOf(state)
  byMonth.set(recap.month, recap.challenges.filter((entry) => entry.completed).length)
  byMonth.set(CURRENT_MONTH, completedThisMonth)
  return byMonth
}

/** One gold group per month with completions, so the ring reads as the user's history. */
export function lifetimeRingGroups(state: AppState): TallyGroup[] {
  return [...completedByMonth(state).values()].filter((count) => count > 0).map((count) => ({ total: count, filled: count }))
}

export function lifetimeMetrics(state: AppState): LifetimeMetrics {
  const byMonth = completedByMonth(state)
  const completedThisMonth = byMonth.get(CURRENT_MONTH) ?? 0

  // The running month only extends the streak once something is done; it can't break it yet.
  let month = completedThisMonth > 0 ? CURRENT_MONTH : shiftMonth(CURRENT_MONTH, -1)
  let monthlyStreak = 0
  while ((byMonth.get(month) ?? 0) > 0) {
    monthlyStreak += 1
    month = shiftMonth(month, -1)
  }

  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
  return {
    totalCompleted: sum([...byMonth.values()]),
    monthlyStreak,
    maxInOneMonth: Math.max(...byMonth.values()),
    kindlKingmaker: sum(seedHistory.map((past) => past.kindlsGiven)) + (recapResult(state)?.kindls.length ?? 0),
    totalVisits: sum(seedHistory.map((past) => past.totalVisits)) + recapOf(state).visits.length + state.visits.length,
  }
}

export interface TierProgress {
  value: number
  level: number
  levels: number
  /** Threshold of the next level, or the top one once every level is reached. */
  goal: number
  maxed: boolean
}

export function tierProgress(badge: Achievement, value: number): TierProgress {
  const level = badge.tiers.filter((threshold) => value >= threshold).length
  const maxed = level === badge.tiers.length
  return { value, level, levels: badge.tiers.length, goal: maxed ? badge.tiers[level - 1] : badge.tiers[level], maxed }
}

const TIER_NAMES = ['Spezl', 'Stammgast', 'Legende']

/** Bavarian ranks shared by every badge: level 1 is a Spezl, the top level a Legende. */
export function tierName(level: number, levels: number): string {
  if (level === levels) return TIER_NAMES.at(-1)!
  return level < TIER_NAMES.length ? TIER_NAMES[level - 1] : `Level ${level}`
}

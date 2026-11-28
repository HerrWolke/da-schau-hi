import { CURRENT_MONTH, seedHistory, type Achievement, type AchievementMetric } from '@/data'
import { shiftMonth } from '@/lib/format'
import type { AppState } from '@/state/model'
import { activeChallenges } from '@/state/selectors'

export type LifetimeMetrics = Record<AchievementMetric, number> & { totalVisits: number }

export function lifetimeMetrics(state: AppState): LifetimeMetrics {
  const completedThisMonth = activeChallenges(state).filter((entry) => entry.completed).length
  const completedByMonth = new Map(seedHistory.map((past) => [past.month, past.completed.length]))
  completedByMonth.set(CURRENT_MONTH, completedThisMonth)

  // The running month only extends the streak once something is done; it can't break it yet.
  let month = completedThisMonth > 0 ? CURRENT_MONTH : shiftMonth(CURRENT_MONTH, -1)
  let monthlyStreak = 0
  while ((completedByMonth.get(month) ?? 0) > 0) {
    monthlyStreak += 1
    month = shiftMonth(month, -1)
  }

  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
  return {
    totalCompleted: sum([...completedByMonth.values()]),
    monthlyStreak,
    maxInOneMonth: Math.max(...completedByMonth.values()),
    kindlKingmaker: sum(seedHistory.map((past) => past.kindlsGiven)) + (state.wrapped?.kindls.length ?? 0),
    totalVisits: sum(seedHistory.map((past) => past.totalVisits)) + state.visits.length,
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

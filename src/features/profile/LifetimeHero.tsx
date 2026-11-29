import { seedHistory } from '@/data'
import { StatHero } from '@/components/StatHero'
import { TallyRing } from '@/components/TallyRing'
import { monthName, pluralWord, withCount } from '@/lib/format'
import { useApp } from '@/state/context'
import { MONTHLY_GOAL } from '@/state/model'
import { lifetimeMetrics, lifetimeRingGroups } from './lifetime'

export function LifetimeHero() {
  const { state } = useApp()
  const metrics = lifetimeMetrics(state)
  const groups = lifetimeRingGroups(state)
  const firstMonth = seedHistory.map((past) => past.month).sort()[0]

  return (
    <StatHero
      title={firstMonth ? `Exploring since ${monthName(firstMonth)}` : 'Your first month'}
      stats={[
        { count: metrics.totalVisits, label: pluralWord(metrics.totalVisits, 'visit') },
        { count: metrics.monthlyStreak, label: `${pluralWord(metrics.monthlyStreak, 'month')} in a row` },
      ]}
      ring={
        <TallyRing
          size={128}
          stroke={10}
          tone="reward"
          groups={groups.length > 0 ? groups : [{ total: MONTHLY_GOAL, filled: 0 }]}
          label={`${withCount(metrics.totalCompleted, 'challenge')} completed across ${withCount(groups.length, 'month')}`}
        >
          <span className="font-display text-5xl leading-none tabular-nums">{metrics.totalCompleted}</span>
          <span className="mt-1 text-xs text-muted">{pluralWord(metrics.totalCompleted, 'challenge')}</span>
        </TallyRing>
      }
    />
  )
}

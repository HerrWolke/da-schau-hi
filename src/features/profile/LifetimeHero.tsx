import { seedHistory } from '@/data'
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
  const lines: [number, string][] = [
    [metrics.totalVisits, pluralWord(metrics.totalVisits, 'visit')],
    [metrics.monthlyStreak, `${pluralWord(metrics.monthlyStreak, 'month')} in a row`],
  ]

  return (
    <section className="surface-inverse rounded-card bg-rauten p-card">
      <h1 className="font-display text-[26px] leading-[1.1]">
        {firstMonth ? `Exploring since ${monthName(firstMonth)}` : 'Your first month'}
      </h1>
      <div className="mt-4 flex items-center gap-5">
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
        <ul className="min-w-0 flex-1 space-y-3">
          {lines.map(([count, label]) => (
            <li key={label}>
              <span className="block font-display text-4xl leading-none text-reward tabular-nums">{count}</span>
              <span className="mt-0.5 block text-sm text-muted">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

import type { ReactNode } from 'react'

export interface HeroStat {
  count: number
  label: string
}

export function StatHero({
  title,
  subtitle,
  ring,
  stats,
}: {
  title: string
  subtitle?: string
  ring: ReactNode
  stats: HeroStat[]
}) {
  return (
    <section className="surface-inverse rounded-card bg-rauten p-card">
      <h1 className="font-display text-[26px] leading-[1.1]">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
      <div className="mt-4 flex items-center gap-5">
        {ring}
        <ul className="min-w-0 flex-1 space-y-3">
          {stats.map((stat) => (
            <li key={stat.label}>
              <span className="block font-display text-4xl leading-none text-reward tabular-nums">{stat.count}</span>
              <span className="mt-0.5 block text-sm text-muted">{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

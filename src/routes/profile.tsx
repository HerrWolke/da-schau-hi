import { createFileRoute } from '@tanstack/react-router'
import { ShieldCheck } from 'lucide-react'
import { BadgeList } from '@/features/profile/BadgeList'
import { LifetimeHero } from '@/features/profile/LifetimeHero'
import { lifetimeMetrics } from '@/features/profile/lifetime'
import { MonthRecaps } from '@/features/profile/MonthRecaps'
import { useApp } from '@/state/context'

export const Route = createFileRoute('/profile')({
  component: ProfilePage,
})

function ProfilePage() {
  const { state } = useApp()
  const metrics = lifetimeMetrics(state)

  return (
    <section className="space-y-section">
      <LifetimeHero />

      <div className="flex items-start gap-3 rounded-card bg-surface-muted p-card">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" />
        <div className="text-sm">
          <p className="font-semibold">Your GPS & photos never leave your phone.</p>
          <p className="mt-0.5 text-muted">
            The only thing shared is your anonymous Kindl vote: which spot, and whether it got a Kindl.
          </p>
        </div>
      </div>

      <div>
        <h2 className="mb-2 font-display text-lg leading-tight">Your months</h2>
        <MonthRecaps />
      </div>

      <div>
        <h2 className="mb-2 font-display text-lg leading-tight">Badges</h2>
        <BadgeList metrics={metrics} />
      </div>
    </section>
  )
}

import { createFileRoute } from '@tanstack/react-router'
import { BadgeList } from '@/features/profile/BadgeList'
import { LifetimeHero } from '@/features/profile/LifetimeHero'
import { lifetimeMetrics } from '@/features/profile/lifetime'
import { MonthRecaps } from '@/features/profile/MonthRecaps'
import { PrivacyNote } from '@/features/profile/PrivacyNote'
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

      <PrivacyNote />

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

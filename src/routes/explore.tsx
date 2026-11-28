import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/explore')({
  component: ExplorePage,
})

function ExplorePage() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight">Explore</h1>
      <p className="text-sm text-muted">Community leaderboard and past months archive.</p>
    </section>
  )
}

import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/profile')({
  component: ProfilePage,
})

// Placeholder: privacy banner, recaps and badges arrive in step 8.
function ProfilePage() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
      <p className="text-sm text-muted">Monthly recaps and lifetime badges.</p>
    </section>
  )
}

import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: DashboardPage,
})

// Placeholder: onboarding picker + dashboard arrive in step 3.
function DashboardPage() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight">Servus! 👋</h1>
      <p className="text-sm text-muted">Your December challenges will live here.</p>
    </section>
  )
}

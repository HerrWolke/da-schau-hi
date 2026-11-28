import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { AppHeader } from '@/components/AppHeader'
import { BottomNav } from '@/components/BottomNav'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  return (
    // Phone shell: full-bleed on mobile, centered 412px column on desktop.
    <div className="mx-auto flex min-h-dvh w-full flex-col bg-surface sm:max-w-content sm:shadow-shell">
      <AppHeader />
      <main className="flex-1 px-page py-section">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}

function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-lg font-semibold">Nothing here, servus!</p>
      <Link to="/" className="mt-2 inline-block text-sm text-brand underline">
        Back to the dashboard
      </Link>
    </div>
  )
}

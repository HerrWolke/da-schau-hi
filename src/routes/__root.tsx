import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { AppHeader } from '@/components/AppHeader'
import { BottomNav } from '@/components/BottomNav'
import { CheckInDialog } from '@/components/CheckInDialog'
import { GeoWatcher } from '@/components/GeoWatcher'
import { WrappedStory } from '@/components/wrapped/WrappedStory'
import { AppProvider } from '@/state/AppProvider'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  return (
    <AppProvider>
      {/* Phone shell: full-bleed on mobile, centered column on desktop. */}
      <div className="mx-auto flex min-h-dvh w-full flex-col bg-surface sm:max-w-content sm:shadow-shell">
        <AppHeader />
        <main className="flex-1 px-page py-section">
          <Outlet />
        </main>
        <BottomNav />
      </div>
      <CheckInDialog />
      <GeoWatcher />
      <WrappedStory />
    </AppProvider>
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

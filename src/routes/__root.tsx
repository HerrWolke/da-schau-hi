import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { CheckInDialog } from '@/features/checkin/CheckInDialog'
import { AppHeader } from '@/features/shell/AppHeader'
import { BottomNav } from '@/features/shell/BottomNav'
import { GeoWatcher } from '@/features/tracking/GeoWatcher'
import { WrappedStory } from '@/features/wrapped/WrappedStory'
import { AppProvider } from '@/state/AppProvider'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  return (
    <AppProvider>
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

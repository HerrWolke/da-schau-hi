import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { CheckInDialog } from '@/features/checkin/CheckInDialog'
import { AppHeader } from '@/features/shell/AppHeader'
import { BottomNav } from '@/features/shell/BottomNav'
import { useAndroidBack } from '@/features/shell/useAndroidBack'
import { useTabSwipe } from '@/features/shell/useTabSwipe'
import { GeoWatcher } from '@/features/tracking/GeoWatcher'
import { WrappedStory } from '@/features/wrapped/WrappedStory'
import { AppProvider } from '@/state/AppProvider'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  const swipeHandlers = useTabSwipe()
  useAndroidBack()
  return (
    <AppProvider>
      <div className="mx-auto flex min-h-dvh w-full flex-col bg-surface sm:max-w-content sm:shadow-shell">
        <AppHeader />
        <main {...swipeHandlers} className="flex-1 px-page py-section [view-transition-name:tab-content]">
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

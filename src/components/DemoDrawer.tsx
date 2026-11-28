import { MapPin, RotateCcw, Satellite } from 'lucide-react'
import { KindlIcon } from '@/components/KindlIcon'
import { bonusSpots } from '@/data'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Pictogram } from '@/components/Pictogram'
import { isNativeApp, type GeoStatus } from '@/lib/location'
import { useApp, type SimulatedPosition } from '@/state/context'
import { activeChallenges } from '@/state/model'

const statusText: Record<GeoStatus, string> = {
  off: 'Off until you pick a challenge',
  starting: 'Waiting for a location fix',
  tracking: isNativeApp ? 'Tracking with native GPS' : 'Tracking with browser GPS',
  denied: 'Location permission denied',
  unavailable: 'Location unavailable',
}

/** Hidden stage tools, opened by tapping the DaSchauHi wordmark 3 times. */
export function DemoDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { state, geoStatus, simulated, setSimulated, resetMonth, openWrapped } = useApp()
  const active = activeChallenges(state)
  const discovered = new Set(state.discoveries.map((d) => d.bonusSpotId))
  // HackaTUM first, then the rest of the undiscovered bonus places.
  const places = bonusSpots
    .filter((b) => !discovered.has(b.id))
    .sort((a, b) => Number(b.name.includes('HackaTUM')) - Number(a.name.includes('HackaTUM')))

  const goTo = (pos: SimulatedPosition) => {
    setSimulated(pos)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-content rounded-t-sheet">
        <DrawerHeader className="px-page group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="font-display text-xl">Demo tools</DrawerTitle>
          <DrawerDescription className="flex items-center gap-1.5">
            <Satellite className="size-4" />
            {simulated ? `Simulating: ${simulated.label}` : statusText[geoStatus]}
          </DrawerDescription>
        </DrawerHeader>

        <div className="mt-3 space-y-section overflow-y-auto px-page pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {simulated && (
            <button
              type="button"
              onClick={() => setSimulated(null)}
              className="w-full rounded-control bg-surface-muted px-4 py-3 text-left text-sm font-semibold text-brand"
            >
              Back to real GPS
            </button>
          )}

          {active.length > 0 && (
            <section>
              <h3 className="font-display text-base">Arrive at a spot</h3>
              <p className="text-sm text-muted">Jumps there. The check-in opens after 4 seconds.</p>
              {active.map(({ challenge, visitedSpotIds }) => {
                const spots = challenge.spots.filter((s) => !visitedSpotIds.has(s.id))
                if (spots.length === 0) return null
                return (
                  <div key={challenge.id} className="mt-3">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <Pictogram category={challenge.category} className="size-4 text-brand" />
                      {challenge.title}
                    </p>
                    <ul className="mt-1 divide-y divide-subtle border-y border-subtle">
                      {spots.map((s) => (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => goTo({ lat: s.lat, lng: s.lng, label: s.name })}
                            className="-mx-2 w-[calc(100%+1rem)] rounded-control px-2 py-2.5 text-left text-sm active:bg-surface-muted"
                          >
                            {s.name}
                            <span className="text-muted">, {s.district}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </section>
          )}

          {active.length > 0 && places.length > 0 && (
            <section>
              <h3 className="font-display text-base">Discover a new place</h3>
              <p className="text-sm text-muted">Logged silently for the month-end recap.</p>
              <ul className="mt-2 divide-y divide-subtle border-y border-subtle">
                {places.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => goTo({ lat: b.lat, lng: b.lng, label: b.name })}
                      className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-2 rounded-control px-2 py-2.5 text-left text-sm active:bg-surface-muted"
                    >
                      <MapPin className="size-4 shrink-0 text-brand" />
                      {b.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {active.length === 0 && <p className="text-sm text-muted">Pick a challenge first to try check-ins.</p>}

          {active.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onOpenChange(false)
                openWrapped()
              }}
              className="flex w-full items-center gap-3 rounded-control bg-surface-muted px-4 py-3 text-left text-sm font-semibold"
            >
              <KindlIcon className="size-5 text-brand" />
              Jump to Month-End Wrapped
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              resetMonth()
              onOpenChange(false)
            }}
            className="flex items-center gap-2 text-sm font-medium text-danger"
          >
            <RotateCcw className="size-4" />
            Reset this month
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

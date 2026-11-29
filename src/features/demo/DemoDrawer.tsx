import { MapPin, RotateCcw, Satellite, Undo2 } from 'lucide-react'
import { bonusSpots, recapSeed } from '@/data'
import { KindlIcon } from '@/components/KindlIcon'
import { Pictogram } from '@/components/Pictogram'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import type { GeoStatus, SimulatedPosition } from '@/features/tracking/location'
import { monthName } from '@/lib/format'
import { isNativeApp } from '@/lib/platform'
import { useApp } from '@/state/context'
import { recapResult } from '@/state/recap'
import { activeChallenges } from '@/state/selectors'

const statusText: Record<GeoStatus, string> = {
  off: 'Off until you pick a challenge',
  starting: 'Waiting for a location fix',
  tracking: isNativeApp ? 'Tracking with native GPS' : 'Tracking with browser GPS',
  denied: 'Location permission denied',
  unavailable: 'Location unavailable',
}

const isHackaTum = (name: string) => Number(name.includes('HackaTUM'))

export function DemoDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { state, geoStatus, simulated, setSimulated, resetMonth, openWrapped, redoWrapped } = useApp()
  const active = activeChallenges(state)
  const discovered = new Set(state.discoveries.map((discovery) => discovery.bonusSpotId))
  const undiscoveredPlaces = bonusSpots
    .filter((bonusSpot) => !discovered.has(bonusSpot.id))
    .sort((first, second) => isHackaTum(second.name) - isHackaTum(first.name))

  const close = () => onOpenChange(false)
  const goTo = (position: SimulatedPosition) => {
    setSimulated(position)
    close()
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

          {active.length === 0 && <p className="text-sm text-muted">Pick a challenge first to try check-ins.</p>}

          {active.length > 0 && (
            <section>
              <h3 className="font-display text-base">Arrive at a spot</h3>
              <p className="text-sm text-muted">Jumps there. The check-in opens after 4 seconds.</p>
              {active.map(({ challenge, visitedSpotIds }) => {
                const unvisited = challenge.spots.filter((spot) => !visitedSpotIds.has(spot.id))
                if (unvisited.length === 0) return null
                return (
                  <div key={challenge.key} className="mt-3">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <Pictogram category={challenge.category} className="size-4 text-brand" />
                      {challenge.title}
                    </p>
                    <ul className="mt-1 row-list">
                      {unvisited.map((spot) => (
                        <li key={spot.id}>
                          <button
                            type="button"
                            onClick={() => goTo({ lat: spot.lat, lng: spot.lng, label: spot.name })}
                            className="tap-row py-2.5 text-sm"
                          >
                            {spot.name}
                            <span className="text-muted">, {spot.district}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </section>
          )}

          {active.length > 0 && undiscoveredPlaces.length > 0 && (
            <section>
              <h3 className="font-display text-base">Discover a new place</h3>
              <p className="text-sm text-muted">Logged silently for the month-end recap.</p>
              <ul className="mt-2 row-list">
                {undiscoveredPlaces.map((bonusSpot) => (
                  <li key={bonusSpot.id}>
                    <button
                      type="button"
                      onClick={() => goTo({ lat: bonusSpot.lat, lng: bonusSpot.lng, label: bonusSpot.name })}
                      className="tap-row flex items-center gap-2 py-2.5 text-sm"
                    >
                      <MapPin className="size-4 shrink-0 text-brand" />
                      {bonusSpot.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <button
            type="button"
            onClick={() => {
              close()
              openWrapped()
            }}
            className="flex w-full items-center gap-3 rounded-control bg-surface-muted px-4 py-3 text-left text-sm font-semibold"
          >
            <KindlIcon className="size-5 text-brand" />
            Open {monthName(recapSeed.month)} Wrapped
          </button>
          {recapResult(state) && (
            <button
              type="button"
              onClick={redoWrapped}
              className="flex w-full items-center gap-3 rounded-control bg-surface-muted px-4 py-3 text-left text-sm font-semibold"
            >
              <Undo2 className="size-5 text-brand" />
              Redo {monthName(recapSeed.month)} Wrapped (vote again)
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              resetMonth()
              close()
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

import { createContext, useContext } from 'react'
import type { LatLng } from '@/lib/geo'
import type { GeoStatus } from '@/lib/location'
import type { AppState, Visit } from './model'

/** Which spot the check-in dialog is asking about, and what triggered it. */
export interface CheckInRequest {
  challengeId: string
  spotId: string
  source: Visit['source']
  /** GPS/demo check-ins: when you entered the spot's radius. */
  arrivedAt?: number
}

/** A fake position set from the Demo Drawer; overrides real GPS while set. */
export interface SimulatedPosition extends LatLng {
  label: string
}

export interface AppContextValue {
  state: AppState
  /** Pick this month's challenges and deal random spots for each. */
  startMonth: (challengeIds: string[]) => void
  /** Pick up one more challenge mid-month (when a slot is free) and deal its spots. */
  addChallenge: (challengeId: string) => void
  /** Drop an active challenge, deleting its visits and photos. */
  dropChallenge: (challengeId: string) => void
  /** Record a visit. Ignored if the spot is already visited or the challenge isn't active. */
  logVisit: (req: CheckInRequest & { photo?: string }) => void
  /** Record leaving a spot's radius (sets leftAt on a GPS visit that has none yet). */
  markLeft: (challengeId: string, spotId: string, at: number) => void
  /** Silently note a bonus place (outside challenges) for the month-end recap. */
  logDiscovery: (bonusSpotId: string) => void
  /** Keep or remove a discovered place from the recap. */
  toggleDiscoveryKept: (bonusSpotId: string) => void
  /** Send the month-end Kindl vote: one anonymous record per visited spot. Once per month. */
  submitKindls: (kindls: { challengeId: string; spotId: string }[]) => void
  /** Wipe this month's picks, visits, discoveries and votes (demo tool). */
  resetMonth: () => void

  /** The Month-End Wrapped story (not persisted). */
  wrappedOpen: boolean
  openWrapped: () => void
  closeWrapped: () => void

  /** The open check-in dialog, if any (not persisted). */
  checkIn: CheckInRequest | null
  openCheckIn: (req: CheckInRequest) => void
  closeCheckIn: () => void

  /** Location tracking state (not persisted). */
  geoStatus: GeoStatus
  setGeoStatus: (status: GeoStatus) => void
  simulated: SimulatedPosition | null
  setSimulated: (pos: SimulatedPosition | null) => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}

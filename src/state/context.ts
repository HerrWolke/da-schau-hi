import { createContext, useContext } from 'react'
import type { GeoStatus, SimulatedPosition } from '@/features/tracking/location'
import type { AppState, CheckInRequest, KindlAward } from './model'

export interface AppContextValue {
  state: AppState
  startMonth: (challengeIds: string[]) => void
  addChallenge: (challengeId: string) => void
  dropChallenge: (challengeId: string) => void
  logVisit: (request: CheckInRequest & { photo?: string }) => void
  markLeft: (challengeId: string, spotId: string, leftAt: number) => void
  logDiscovery: (bonusSpotId: string) => void
  toggleDiscoveryKept: (bonusSpotId: string) => void
  submitKindls: (kindls: KindlAward[]) => void
  activateChallenge: (challengeId: string) => void
  resetMonth: () => void

  checkIn: CheckInRequest | null
  openCheckIn: (request: CheckInRequest) => void
  closeCheckIn: () => void

  wrappedOpen: boolean
  openWrapped: () => void
  closeWrapped: () => void

  geoStatus: GeoStatus
  setGeoStatus: (status: GeoStatus) => void
  simulated: SimulatedPosition | null
  setSimulated: (position: SimulatedPosition | null) => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside <AppProvider>')
  return context
}

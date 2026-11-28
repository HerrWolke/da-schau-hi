import { createContext, useContext } from 'react'
import type { AppState, Visit } from './model'

/** Which spot the check-in dialog is asking about, and what triggered it. */
export interface CheckInRequest {
  challengeId: string
  spotId: string
  source: Visit['source']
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

  /** The open check-in dialog, if any (not persisted). */
  checkIn: CheckInRequest | null
  openCheckIn: (req: CheckInRequest) => void
  closeCheckIn: () => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}

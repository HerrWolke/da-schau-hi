import { createContext, useContext } from 'react'
import type { AppState } from './model'

export interface AppContextValue {
  state: AppState
  /** Pick this month's challenges and deal random spots for each. */
  startMonth: (challengeIds: string[]) => void
  /** Drop the current picks (only offered before the first visit). */
  resetPicks: () => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}

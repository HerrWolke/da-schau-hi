import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { getChallenge } from '@/data'
import { AppContext, type AppContextValue } from './context'
import { dealSpots, loadState, saveState, type AppState } from './model'

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => saveState(state), [state])

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      startMonth: (challengeIds) =>
        setState((s) => ({
          ...s,
          picks: challengeIds.flatMap((id) => {
            const challenge = getChallenge(id)
            return challenge ? [{ challengeId: id, assignedSpotIds: dealSpots(challenge) }] : []
          }),
        })),
      resetPicks: () => setState((s) => ({ ...s, picks: [], visits: [] })),
    }),
    [state],
  )

  return <AppContext value={value}>{children}</AppContext>
}

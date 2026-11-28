import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { getChallenge } from '@/data'
import { AppContext, type AppContextValue, type CheckInRequest } from './context'
import { canPickUpMore, dealSpots, loadState, saveState, type AppState } from './model'

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)
  const [checkIn, setCheckIn] = useState<CheckInRequest | null>(null)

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
      addChallenge: (challengeId) =>
        setState((s) => {
          const challenge = getChallenge(challengeId)
          if (!challenge || s.picks.some((p) => p.challengeId === challengeId) || !canPickUpMore(s)) return s
          return { ...s, picks: [...s.picks, { challengeId, assignedSpotIds: dealSpots(challenge) }] }
        }),
      dropChallenge: (challengeId) =>
        setState((s) => ({
          ...s,
          picks: s.picks.filter((p) => p.challengeId !== challengeId),
          visits: s.visits.filter((v) => v.challengeId !== challengeId),
        })),
      logVisit: ({ challengeId, spotId, source, photo }) =>
        setState((s) => {
          const active = s.picks.some((p) => p.challengeId === challengeId)
          const already = s.visits.some((v) => v.challengeId === challengeId && v.spotId === spotId)
          if (!active || already) return s
          return { ...s, visits: [...s.visits, { challengeId, spotId, source, photo, at: Date.now() }] }
        }),
      checkIn,
      openCheckIn: setCheckIn,
      closeCheckIn: () => setCheckIn(null),
    }),
    [state, checkIn],
  )

  return <AppContext value={value}>{children}</AppContext>
}

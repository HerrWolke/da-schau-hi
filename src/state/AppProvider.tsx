import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { getChallenge } from '@/data'
import type { GeoStatus } from '@/lib/location'
import { AppContext, type AppContextValue, type CheckInRequest, type SimulatedPosition } from './context'
import { canPickUpMore, dealSpots, initialState, loadState, saveState, type AppState } from './model'

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)
  const [checkIn, setCheckIn] = useState<CheckInRequest | null>(null)
  const [geoStatus, setGeoStatus] = useState<GeoStatus>('off')
  const [simulated, setSimulated] = useState<SimulatedPosition | null>(null)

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
      logVisit: ({ challengeId, spotId, source, photo, arrivedAt }) =>
        setState((s) => {
          const active = s.picks.some((p) => p.challengeId === challengeId)
          const already = s.visits.some((v) => v.challengeId === challengeId && v.spotId === spotId)
          if (!active || already) return s
          return { ...s, visits: [...s.visits, { challengeId, spotId, source, photo, arrivedAt, at: Date.now() }] }
        }),
      markLeft: (challengeId, spotId, at) =>
        setState((s) => {
          const i = s.visits.findIndex(
            (v) => v.challengeId === challengeId && v.spotId === spotId && v.arrivedAt && !v.leftAt,
          )
          if (i < 0) return s
          const visits = [...s.visits]
          visits[i] = { ...visits[i], leftAt: at }
          return { ...s, visits }
        }),
      logDiscovery: (bonusSpotId) =>
        setState((s) =>
          s.discoveries.some((d) => d.bonusSpotId === bonusSpotId)
            ? s
            : { ...s, discoveries: [...s.discoveries, { bonusSpotId, at: Date.now(), kept: true }] },
        ),
      resetMonth: () => {
        setState(initialState())
        setSimulated(null)
        setCheckIn(null)
      },
      checkIn,
      openCheckIn: setCheckIn,
      closeCheckIn: () => setCheckIn(null),
      geoStatus,
      setGeoStatus,
      simulated,
      setSimulated,
    }),
    [state, checkIn, geoStatus, simulated],
  )

  return <AppContext value={value}>{children}</AppContext>
}

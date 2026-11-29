import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { GeoStatus, SimulatedPosition } from '@/features/tracking/location'
import * as actions from './actions'
import { AppContext, type AppContextValue } from './context'
import { initialState, loadState, saveState, type AppState, type CheckInRequest } from './model'

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)
  const [checkIn, setCheckIn] = useState<CheckInRequest | null>(null)
  const [wrappedOpen, setWrappedOpen] = useState(false)
  const [geoStatus, setGeoStatus] = useState<GeoStatus>('off')
  const [simulated, setSimulated] = useState<SimulatedPosition | null>(null)

  useEffect(() => saveState(state), [state])

  const value = useMemo<AppContextValue>(() => {
    const dispatch =
      <Args extends unknown[]>(action: (current: AppState, ...args: Args) => AppState) =>
      (...args: Args) =>
        setState((current) => action(current, ...args))

    return {
      state,
      startMonth: dispatch(actions.startMonth),
      addChallenge: dispatch(actions.addChallenge),
      dropChallenge: dispatch(actions.dropChallenge),
      logVisit: dispatch(actions.logVisit),
      markLeft: dispatch(actions.markLeft),
      logDiscovery: dispatch(actions.logDiscovery),
      toggleRecapPlace: dispatch(actions.toggleRecapPlace),
      submitKindls: dispatch(actions.submitKindls),
      activateChallenge: dispatch(actions.activateChallenge),
      redoWrapped: dispatch(actions.redoWrapped),
      resetMonth: () => {
        setState(initialState())
        setSimulated(null)
        setCheckIn(null)
        setWrappedOpen(false)
      },
      checkIn,
      openCheckIn: setCheckIn,
      closeCheckIn: () => setCheckIn(null),
      wrappedOpen,
      openWrapped: () => setWrappedOpen(true),
      closeWrapped: () => setWrappedOpen(false),
      geoStatus,
      setGeoStatus,
      simulated,
      setSimulated,
    }
  }, [state, checkIn, wrappedOpen, geoStatus, simulated])

  return <AppContext value={value}>{children}</AppContext>
}

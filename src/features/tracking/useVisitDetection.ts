import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { bonusSpots, type Challenge, type Spot } from '@/data'
import { useApp, type AppContextValue } from '@/state/context'
import { activeChallenges, challengeStatus, findActiveChallenge } from '@/state/selectors'
import { notifyArrival, onArrivalAnswer } from './arrivalNotifications'
import { distanceM, type LatLng } from './geo'
import { watchLocation, type Fix } from './location'

const DWELL_MS = 4000
const TICK_MS = 250

export interface Dwell {
  spotName: string
  progress: number
}

interface NearbySpot {
  challenge: Challenge
  spot: Spot
  distance: number
  visited: boolean
}

function spotsWithinRadius(position: LatLng, app: AppContextValue): Map<string, NearbySpot> {
  const nearby = new Map<string, NearbySpot>()
  for (const { challenge, visitedSpotIds } of activeChallenges(app.state)) {
    for (const spot of challenge.spots) {
      const distance = distanceM(position, spot)
      if (distance <= spot.radiusM) {
        nearby.set(`${challenge.key}:${spot.id}`, { challenge, spot, distance, visited: visitedSpotIds.has(spot.id) })
      }
    }
  }
  return nearby
}

/**
 * Turns location fixes into check-ins: staying 4 s inside a spot's radius opens the check-in
 * (plus a notification when backgrounded), and bonus spots are logged as discoveries.
 */
export function useVisitDetection(): { dwell: Dwell | null; discovered: string | null } {
  const app = useApp()
  const { setGeoStatus } = app
  const tracking = app.state.picks.length > 0

  const appRef = useRef(app)
  useLayoutEffect(() => {
    appRef.current = app
  })

  const lastFix = useRef<Fix | null>(null)
  const enteredAt = useRef(new Map<string, number>())
  const promptedDuringStay = useRef(new Set<string>())
  // Also run on every fix: background WebViews throttle timers, but location callbacks keep coming.
  const tickRef = useRef<() => void>(() => undefined)
  const [dwell, setDwell] = useState<Dwell | null>(null)
  const [discovered, setDiscovered] = useState<string | null>(null)

  useEffect(() => {
    if (!tracking) {
      setGeoStatus('off')
      return
    }
    return watchLocation((fix) => {
      lastFix.current = fix
      tickRef.current()
    }, setGeoStatus)
  }, [tracking, setGeoStatus])

  useEffect(() => {
    if (!tracking) return

    const tick = () => {
      const current = appRef.current
      const position = current.simulated ?? lastFix.current
      if (!position) return
      const now = Date.now()

      for (const bonusSpot of bonusSpots) {
        const known = current.state.discoveries.some((discovery) => discovery.bonusSpotId === bonusSpot.id)
        if (!known && distanceM(position, bonusSpot) <= bonusSpot.radiusM) {
          current.logDiscovery(bonusSpot.id)
          setDiscovered(bonusSpot.name)
        }
      }

      const nearby = spotsWithinRadius(position, current)
      for (const key of [...enteredAt.current.keys()]) {
        if (nearby.has(key)) continue
        const [challengeKey, spotId] = key.split(':')
        current.markLeft(challengeKey, spotId, now)
        enteredAt.current.delete(key)
        promptedDuringStay.current.delete(key)
      }
      for (const key of nearby.keys()) {
        if (!enteredAt.current.has(key)) enteredAt.current.set(key, now)
      }

      const closest = [...nearby.entries()]
        .filter(([key, candidate]) => !candidate.visited && !promptedDuringStay.current.has(key))
        .sort(([, first], [, second]) => first.distance - second.distance)[0]
      if (!closest || current.checkIn) {
        setDwell(null)
        return
      }

      const [key, { challenge, spot }] = closest
      const arrivedAt = enteredAt.current.get(key)!
      const elapsed = now - arrivedAt
      if (elapsed < DWELL_MS) {
        setDwell({ spotName: spot.name, progress: elapsed / DWELL_MS })
        return
      }

      promptedDuringStay.current.add(key)
      setDwell(null)
      const source = current.simulated ? 'demo' : 'gps'
      current.openCheckIn({ challengeKey: challenge.key, spotId: spot.id, source, arrivedAt })
      const visitedCount = findActiveChallenge(current.state, challenge.key)?.visitedSpotIds.size ?? 0
      notifyArrival({
        spotName: spot.name,
        challengeTitle: challenge.title,
        challengeKey: challenge.key,
        spotId: spot.id,
        source,
        arrivedAt,
        progressAfterLog: challengeStatus(visitedCount + 1, challenge.targetVisits),
      })
    }

    tickRef.current = tick
    tick()
    const intervalId = setInterval(tick, TICK_MS)
    return () => {
      clearInterval(intervalId)
      tickRef.current = () => undefined
    }
  }, [tracking])

  useEffect(
    () =>
      onArrivalAnswer(({ action, challengeKey, spotId, source, arrivedAt }) => {
        const { checkIn, logVisit, closeCheckIn } = appRef.current
        if (action === 'yes') logVisit({ challengeKey, spotId, source, arrivedAt })
        if (checkIn?.challengeKey === challengeKey && checkIn.spotId === spotId) closeCheckIn()
      }),
    [],
  )

  useEffect(() => {
    if (!discovered) return
    const timeoutId = setTimeout(() => setDiscovered(null), 3500)
    return () => clearTimeout(timeoutId)
  }, [discovered])

  return { dwell, discovered }
}

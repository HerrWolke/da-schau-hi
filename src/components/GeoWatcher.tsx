import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import { bonusSpots, type Challenge, type Spot } from '@/data'
import { distanceM } from '@/lib/geo'
import { notifyArrival, onArrivalAction, watchLocation, type Fix } from '@/lib/location'
import { useApp } from '@/state/context'
import { activeChallenges, challengeStatus } from '@/state/model'

/** How long you have to stay within a spot's radius before the check-in opens (short for stage demos). */
const DWELL_MS = 4000
const TICK_MS = 250

interface Nearby {
  challenge: Challenge
  spot: Spot
  distance: number
  visited: boolean
}

/**
 * Turns location fixes (real GPS, Android Fake GPS, or the Demo Drawer's simulated
 * position) into check-ins:
 *  - stay within a challenge spot's radius for 4 s → check-in dialog (+ notification if backgrounded)
 *  - entering/leaving a radius records arrivedAt / leftAt on the visit
 *  - entering a bonus spot's radius → silently logged as a discovery
 */
export function GeoWatcher() {
  const app = useApp()
  const { setGeoStatus } = app
  const tracking = app.state.picks.length > 0

  // The tick reads the latest app state through a ref, so the interval never restarts.
  const appRef = useRef(app)
  useLayoutEffect(() => {
    appRef.current = app
  })

  const lastFix = useRef<Fix | null>(null)
  /** "challengeId:spotId" → when you entered its radius. */
  const presence = useRef(new Map<string, number>())
  /** Spots already prompted during the current stay (so "Not now" doesn't re-open it). */
  const prompted = useRef(new Set<string>())
  const [dwell, setDwell] = useState<{ name: string; progress: number } | null>(null)
  const [discovered, setDiscovered] = useState<string | null>(null)
  /** Latest tick, also run on every fix: background WebViews throttle timers, location callbacks still arrive. */
  const tickRef = useRef<() => void>(() => undefined)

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
      const { state, simulated, checkIn, openCheckIn, logDiscovery, markLeft } = appRef.current
      const pos = simulated ?? lastFix.current
      if (!pos) return
      const now = Date.now()

      for (const b of bonusSpots) {
        if (distanceM(pos, b) <= b.radiusM && !state.discoveries.some((d) => d.bonusSpotId === b.id)) {
          logDiscovery(b.id)
          setDiscovered(b.name)
        }
      }

      const inside = new Map<string, Nearby>()
      for (const a of activeChallenges(state)) {
        for (const spot of a.challenge.spots) {
          const distance = distanceM(pos, spot)
          if (distance <= spot.radiusM) {
            inside.set(`${a.challenge.id}:${spot.id}`, {
              challenge: a.challenge,
              spot,
              distance,
              visited: a.visitedSpotIds.has(spot.id),
            })
          }
        }
      }
      for (const key of [...presence.current.keys()]) {
        if (inside.has(key)) continue
        const [challengeId, spotId] = key.split(':')
        markLeft(challengeId, spotId, now)
        presence.current.delete(key)
        prompted.current.delete(key)
      }
      for (const key of inside.keys()) if (!presence.current.has(key)) presence.current.set(key, now)

      const next = [...inside.entries()]
        .filter(([key, n]) => !n.visited && !prompted.current.has(key))
        .sort((a, b) => a[1].distance - b[1].distance)[0]
      if (!next || checkIn) {
        setDwell(null)
        return
      }
      const [key, { challenge, spot }] = next
      const arrivedAt = presence.current.get(key)!
      const elapsed = now - arrivedAt
      if (elapsed < DWELL_MS) {
        setDwell({ name: spot.name, progress: elapsed / DWELL_MS })
        return
      }
      prompted.current.add(key)
      setDwell(null)
      const source = simulated ? 'demo' : 'gps'
      openCheckIn({ challengeId: challenge.id, spotId: spot.id, source, arrivedAt })
      const count = activeChallenges(state).find((a) => a.challenge.id === challenge.id)?.visitedSpotIds.size ?? 0
      notifyArrival({
        spotName: spot.name,
        challengeTitle: challenge.title,
        challengeId: challenge.id,
        spotId: spot.id,
        source,
        arrivedAt,
        afterLog: challengeStatus(count + 1, challenge.targetVisits),
      })
    }
    tickRef.current = tick
    tick()
    const id = setInterval(tick, TICK_MS)
    return () => {
      clearInterval(id)
      tickRef.current = () => undefined
    }
  }, [tracking])

  // "Yes, log it" / "Not here" tapped on the notification: handled here, the app stays closed.
  useEffect(
    () =>
      onArrivalAction(({ action, challengeId, spotId, source, arrivedAt }) => {
        const { checkIn, logVisit, closeCheckIn } = appRef.current
        if (action === 'yes') logVisit({ challengeId, spotId, source, arrivedAt })
        if (checkIn?.challengeId === challengeId && checkIn.spotId === spotId) closeCheckIn()
      }),
    [],
  )

  useEffect(() => {
    if (!discovered) return
    const t = setTimeout(() => setDiscovered(null), 3500)
    return () => clearTimeout(t)
  }, [discovered])

  if (!dwell && !discovered) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--spacing-tabbar)+env(safe-area-inset-bottom)+0.75rem)] z-40 mx-auto flex max-w-content justify-center px-page">
      {dwell ? (
        <div role="status" className="flex items-center gap-3 rounded-pill bg-brand py-2 pr-4 pl-2 text-on-brand shadow-popover">
          <DwellRing progress={dwell.progress} />
          <span className="text-sm font-medium">You're near {dwell.name}</span>
        </div>
      ) : (
        <div role="status" className="flex items-center gap-3 rounded-pill border border-subtle bg-surface py-2 pr-4 pl-3 shadow-popover">
          <MapPin className="size-5 text-brand" />
          <span className="text-sm">
            <span className="font-semibold">New place discovered:</span> {discovered}
          </span>
        </div>
      )}
    </div>
  )
}

/** Tiny countdown ring that fills gold while you dwell. */
function DwellRing({ progress }: { progress: number }) {
  const r = 11
  const c = 2 * Math.PI * r
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" className="-rotate-90" aria-hidden="true">
      <circle cx="14" cy="14" r={r} fill="none" stroke="var(--on-brand-muted)" strokeOpacity="0.35" strokeWidth="3" />
      <circle
        cx="14"
        cy="14"
        r={r}
        fill="none"
        stroke="var(--reward)"
        strokeWidth="3"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(1, progress))}
        className="transition-[stroke-dashoffset] duration-200 ease-linear"
      />
    </svg>
  )
}

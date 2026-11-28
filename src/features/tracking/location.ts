import { registerPlugin } from '@capacitor/core'
import type { BackgroundGeolocationPlugin } from '@capacitor-community/background-geolocation'
import { isNativeApp } from '@/lib/platform'
import { prepareArrivalNotifications } from './arrivalNotifications'
import type { LatLng } from './geo'

export interface Fix extends LatLng {
  accuracy: number
  time: number
}

/** Set from the Demo Drawer; overrides real GPS while set. */
export interface SimulatedPosition extends LatLng {
  label: string
}

export type GeoStatus = 'off' | 'starting' | 'tracking' | 'denied' | 'unavailable'

type FixHandler = (fix: Fix) => void
type StatusHandler = (status: GeoStatus) => void

const BackgroundGeolocation = registerPlugin<BackgroundGeolocationPlugin>('BackgroundGeolocation')

/** Native background location in the app (Android mock-location apps included), browser geolocation otherwise. */
export function watchLocation(onFix: FixHandler, onStatus: StatusHandler): () => void {
  onStatus('starting')
  return isNativeApp ? watchNative(onFix, onStatus) : watchBrowser(onFix, onStatus)
}

export function openLocationSettings(): void {
  if (isNativeApp) void BackgroundGeolocation.openSettings()
}

function watchNative(onFix: FixHandler, onStatus: StatusHandler): () => void {
  let watcherId: string | undefined
  let stopped = false

  const start = async () => {
    await prepareArrivalNotifications()
    if (stopped) return
    const id = await BackgroundGeolocation.addWatcher(
      {
        backgroundTitle: 'DaSchauHi is looking for hidden gems',
        backgroundMessage: 'Visits are detected automatically. Your location stays on this phone.',
        requestPermissions: true,
        stale: false,
        distanceFilter: 0,
      },
      (location, error) => {
        if (error) {
          onStatus(error.code === 'NOT_AUTHORIZED' ? 'denied' : 'unavailable')
          return
        }
        if (!location) return
        onStatus('tracking')
        onFix({
          lat: location.latitude,
          lng: location.longitude,
          accuracy: location.accuracy,
          time: location.time ?? Date.now(),
        })
      },
    )
    if (stopped) void BackgroundGeolocation.removeWatcher({ id })
    else watcherId = id
  }
  start().catch(() => onStatus('unavailable'))

  return () => {
    stopped = true
    if (watcherId) void BackgroundGeolocation.removeWatcher({ id: watcherId })
  }
}

function watchBrowser(onFix: FixHandler, onStatus: StatusHandler): () => void {
  if (!('geolocation' in navigator)) {
    onStatus('unavailable')
    return () => undefined
  }
  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      onStatus('tracking')
      onFix({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        time: position.timestamp,
      })
    },
    (error) => {
      if (error.code === error.PERMISSION_DENIED) onStatus('denied')
      else if (error.code === error.POSITION_UNAVAILABLE) onStatus('unavailable')
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 20_000 },
  )
  return () => navigator.geolocation.clearWatch(watchId)
}

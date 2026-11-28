// One location source for the whole app.
// In the Android app: native background location (foreground service + notification),
// so visits are detected with the phone in a pocket. Android "Fake GPS" mock
// locations flow through here too. In a browser: navigator.geolocation.
import {Capacitor, registerPlugin, type PluginListenerHandle} from '@capacitor/core'
import type {BackgroundGeolocationPlugin} from '@capacitor-community/background-geolocation'
import {LocalNotifications} from '@capacitor/local-notifications'
import type {LatLng} from './geo'

export interface Fix extends LatLng {
    accuracy: number
    time: number
}

/** off = not started (no challenges picked yet). */
export type GeoStatus = 'off' | 'starting' | 'tracking' | 'denied' | 'unavailable'

export const isNativeApp = Capacitor.isNativePlatform()
const BackgroundGeolocation = registerPlugin<BackgroundGeolocationPlugin>('BackgroundGeolocation')
/** High-importance channel so arrivals pop up as a heads-up banner, not just a silent shade entry. */
const ARRIVALS_CHANNEL = 'arrivals'

/** App-local native plugin (android/app/.../ArrivalNotificationsPlugin.java): arrival notification whose
 *  "Yes, log it" / "Not here" buttons are handled in the background, without opening the app. */
interface ArrivalNotificationsPlugin {
    notify(options: {
        id: number
        title: string
        body: string
        challengeId: string
        spotId: string
        source: 'gps' | 'demo'
        arrivedAt: number
        loggedTitle: string
        loggedBody: string
    }): Promise<void>
    drainPending(): Promise<{ actions: ArrivalAction[] }>
    addListener(event: 'arrivalAction', cb: (a: ArrivalAction) => void): Promise<PluginListenerHandle>
}

/** The answer from a notification button. */
export interface ArrivalAction {
    action: 'yes' | 'no'
    challengeId: string
    spotId: string
    source: 'gps' | 'demo'
    arrivedAt: number
}

const ArrivalNotifications = registerPlugin<ArrivalNotificationsPlugin>('ArrivalNotifications')

/** Start watching; returns a stop function. */
export function watchLocation(onFix: (fix: Fix) => void, onStatus: (status: GeoStatus) => void): () => void {
    onStatus('starting')
    return isNativeApp ? watchNative(onFix, onStatus) : watchWeb(onFix, onStatus)
}

function watchNative(onFix: (fix: Fix) => void, onStatus: (status: GeoStatus) => void): () => void {
    let id: string | undefined
    let stopped = false

    const start = async () => {
        // Android 13+ needs this to show the "tracking" notification and arrival alerts.
        await LocalNotifications.requestPermissions().catch(() => undefined)
        await LocalNotifications.createChannel({
            id: ARRIVALS_CHANNEL,
            name: 'Arrivals',
            description: "Tells you when you're at a challenge spot",
            importance: 4, // IMPORTANCE_HIGH → heads-up banner
            visibility: 1,
            vibration: true,
        }).catch(() => undefined)
        if (stopped) return
        const watcherId = await BackgroundGeolocation.addWatcher(
            {
                backgroundTitle: 'DaSchauHi is looking for hidden gems',
                backgroundMessage: 'Visits are detected automatically. Your location stays on this phone.',
                requestPermissions: true,
                stale: false,
                distanceFilter: 0,
            },
            (loc, err) => {
                if (err) {
                    onStatus(err.code === 'NOT_AUTHORIZED' ? 'denied' : 'unavailable')
                    return
                }
                if (!loc) return
                onStatus('tracking')
                onFix({lat: loc.latitude, lng: loc.longitude, accuracy: loc.accuracy, time: loc.time ?? Date.now()})
            },
        )
        if (stopped) void BackgroundGeolocation.removeWatcher({id: watcherId})
        else id = watcherId
    }
    start().catch(() => onStatus('unavailable'))

    return () => {
        stopped = true
        if (id) void BackgroundGeolocation.removeWatcher({id})
    }
}

function watchWeb(onFix: (fix: Fix) => void, onStatus: (status: GeoStatus) => void): () => void {
    if (!('geolocation' in navigator)) {
        onStatus('unavailable')
        return () => undefined
    }
    const id = navigator.geolocation.watchPosition(
        (p) => {
            onStatus('tracking')
            onFix({lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, time: p.timestamp})
        },
        (e) => {
            if (e.code === e.PERMISSION_DENIED) onStatus('denied')
            else if (e.code === e.POSITION_UNAVAILABLE) onStatus('unavailable')
            // TIMEOUT: keep waiting, the watch stays active.
        },
        {enableHighAccuracy: true, maximumAge: 0, timeout: 20_000},
    )
    return () => navigator.geolocation.clearWatch(id)
}

/** Opens the app's system settings (native only), e.g. after location was denied. */
export function openLocationSettings(): void {
    if (isNativeApp) void BackgroundGeolocation.openSettings()
}

export interface ArrivalNotice {
    spotName: string
    challengeTitle: string
    challengeId: string
    spotId: string
    source: 'gps' | 'demo'
    arrivedAt: number
    /** Shown after "Yes, log it", e.g. "2 more visits to go". */
    afterLog: string
}

/** Heads-up notification with Yes / Not here buttons when a check-in is ready while the app is in the background. */
export function notifyArrival(n: ArrivalNotice): void {
    if (!isNativeApp || document.visibilityState === 'visible') return
    void ArrivalNotifications.notify({
        id: Date.now() % 1_000_000_000,
        title: `You're at "${n.spotName}"!`,
        body: `Did we catch that correctly? Just tap yes to log to "${n.challengeTitle}".`,
        challengeId: n.challengeId,
        spotId: n.spotId,
        source: n.source,
        arrivedAt: n.arrivedAt,
        loggedTitle: `Logged: ${n.spotName}`,
        loggedBody: `${n.challengeTitle}: ${n.afterLog}`,
    }).catch(() => undefined)
}

/** Subscribe to notification button answers (native only). Also replays answers given while the app was closed. */
export function onArrivalAction(cb: (a: ArrivalAction) => void): () => void {
    if (!isNativeApp) return () => undefined
    let handle: PluginListenerHandle | undefined
    let stopped = false
    void ArrivalNotifications.addListener('arrivalAction', cb).then((h) => {
        if (stopped) void h.remove()
        else handle = h
    })
    void ArrivalNotifications.drainPending()
        .then(({actions}) => actions.forEach(cb))
        .catch(() => undefined)
    return () => {
        stopped = true
        void handle?.remove()
    }
}

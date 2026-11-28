// One location source for the whole app.
// In the Android app: native background location (foreground service + notification),
// so visits are detected with the phone in a pocket. Android "Fake GPS" mock
// locations flow through here too. In a browser: navigator.geolocation.
import {Capacitor, registerPlugin} from '@capacitor/core'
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
        await LocalNotifications.registerActionTypes({
            types: [
                {
                    id: 'location_reached',
                    actions: [
                        {
                            id: 'not_now',
                            title: 'Not now',
                        },
                        {
                            id: 'yes',
                            title: 'Yes'
                        }
                    ]
                }
            ]
        });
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

/** Heads-up notification when a check-in is ready while the app is in the background. */
export function notifyArrival(spotName: string, challengeTitle: string): void {
    if (!isNativeApp || document.visibilityState === 'visible') return
    void LocalNotifications.schedule({
        notifications: [
            {
                id: Date.now() % 2_147_483_647,
                title: `You're at ${spotName}!`,
                body: `Tap to log your visit to ${challengeTitle}.`,
                channelId: ARRIVALS_CHANNEL,
                // Immediate notification: no exact alarm needed. Otherwise the plugin first opens the
                // "Alarms & reminders" settings screen, which can't open in the background, and the alert stalls.
                isExactNotification: false,
                actionTypeId: 'location_reached',
                smallIcon: 'ic_tracking',
                iconColor: '#005A9F',
            },
        ],
    }).catch(() => undefined)
}

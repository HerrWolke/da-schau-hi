import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { isNativeApp } from '@/lib/platform'
import type { VisitSource } from '@/state/model'

// App-local plugin: android/app/src/main/java/de/daschauhi/app/ArrivalNotificationsPlugin.java
interface ArrivalNotificationsPlugin {
  notify(options: {
    id: number
    title: string
    body: string
    challengeKey: string
    spotId: string
    source: VisitSource
    arrivedAt: number
    loggedTitle: string
    loggedBody: string
  }): Promise<void>
  drainPending(): Promise<{ actions: ArrivalAnswer[] }>
  addListener(event: 'arrivalAction', listener: (answer: ArrivalAnswer) => void): Promise<PluginListenerHandle>
}

export interface ArrivalAnswer {
  action: 'yes' | 'no'
  challengeKey: string
  spotId: string
  source: VisitSource
  arrivedAt: number
}

export interface Arrival {
  spotName: string
  challengeTitle: string
  challengeKey: string
  spotId: string
  source: VisitSource
  arrivedAt: number
  progressAfterLog: string
}

const ArrivalNotifications = registerPlugin<ArrivalNotificationsPlugin>('ArrivalNotifications')
const ARRIVALS_CHANNEL = 'arrivals'

export async function prepareArrivalNotifications(): Promise<void> {
  await LocalNotifications.requestPermissions().catch(() => undefined)
  await LocalNotifications.createChannel({
    id: ARRIVALS_CHANNEL,
    name: 'Arrivals',
    description: "Tells you when you're at a challenge spot",
    importance: 4, // High importance, otherwise Android shows no heads-up banner.
    visibility: 1,
    vibration: true,
  }).catch(() => undefined)
}

/** Only while the app is in the background; in the foreground the check-in dialog opens instead. */
export function notifyArrival(arrival: Arrival): void {
  if (!isNativeApp || document.visibilityState === 'visible') return
  void ArrivalNotifications.notify({
    id: Date.now() % 1_000_000_000,
    title: `You're at "${arrival.spotName}"!`,
    body: `Did we catch that correctly? Just tap yes to log to "${arrival.challengeTitle}".`,
    challengeKey: arrival.challengeKey,
    spotId: arrival.spotId,
    source: arrival.source,
    arrivedAt: arrival.arrivedAt,
    loggedTitle: `Logged: ${arrival.spotName}`,
    loggedBody: `${arrival.challengeTitle}: ${arrival.progressAfterLog}`,
  }).catch(() => undefined)
}

/** Answers from the notification buttons, including ones given while the app was closed. */
export function onArrivalAnswer(listener: (answer: ArrivalAnswer) => void): () => void {
  if (!isNativeApp) return () => undefined
  let handle: PluginListenerHandle | undefined
  let stopped = false
  void ArrivalNotifications.addListener('arrivalAction', listener).then((listenerHandle) => {
    if (stopped) void listenerHandle.remove()
    else handle = listenerHandle
  })
  void ArrivalNotifications.drainPending()
    .then(({ actions }) => actions.forEach(listener))
    .catch(() => undefined)
  return () => {
    stopped = true
    void handle?.remove()
  }
}

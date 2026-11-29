import type { Spot } from '@/data'
import { isNativeApp } from './platform'

/** The spot's curated share link, or a search on its coordinates. */
export function mapsUrl({ maps_link, lat, lng }: Pick<Spot, 'maps_link' | 'lat' | 'lng'>): string {
  return maps_link ?? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
}

// In the app, Capacitor hands non-app URLs to Android, which opens the Maps app.
export const mapsLinkTarget = isNativeApp ? undefined : '_blank'

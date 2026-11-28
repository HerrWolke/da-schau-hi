import { isNativeApp } from './platform'

interface Place {
  name: string
  lat: number
  lng: number
}

/** Android hands `geo:` links to whichever maps app the user has; the web opens Google Maps. */
export function mapsUrl({ name, lat, lng }: Place): string {
  return isNativeApp
    ? `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(name)})`
    : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
}

export const mapsLinkTarget = isNativeApp ? undefined : '_blank'

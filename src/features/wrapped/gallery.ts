import { Capacitor, registerPlugin } from '@capacitor/core'
import { getSpot } from '@/data'
import type { Visit } from '@/state/model'

export type GalleryAccess = 'granted' | 'limited' | 'prompt' | 'denied'

interface PhotoPlace {
  id: string
  lat: number
  lng: number
  radiusM: number
  /** The visit's days: a photo only counts if it was taken on one of them. */
  from: number
  to: number
}

interface GalleryPhoto {
  placeId: string
  uri: string
  takenAt: number
  thumbnail: string | null
}

// App-local plugin: android/app/src/main/java/de/daschauhi/app/VisitPhotosPlugin.java
interface VisitPhotosPlugin {
  checkAccess(): Promise<{ access: GalleryAccess }>
  requestAccess(): Promise<{ access: GalleryAccess }>
  findPhotos(options: { from: number; to: number; places: PhotoPlace[] }): Promise<{ photos: GalleryPhoto[] }>
}

const VisitPhotos = registerPlugin<VisitPhotosPlugin>('VisitPhotos')

export const visitKey = (visit: Pick<Visit, 'challengeKey' | 'spotId'>) => `${visit.challengeKey}:${visit.spotId}`

export const supportsGallery = Capacitor.isPluginAvailable('VisitPhotos')

export async function galleryAccess(): Promise<GalleryAccess> {
  return (await VisitPhotos.checkAccess()).access
}

export async function requestGalleryAccess(): Promise<GalleryAccess> {
  return (await VisitPhotos.requestAccess()).access
}

const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0)
const endOfDay = (time: number) => new Date(time).setHours(23, 59, 59, 999)

/** Photos whose GPS position lies at a visited spot, taken on a day of that visit. */
export async function findVisitPhotos(month: string, visits: Visit[]) {
  const places = visits.flatMap((visit) => {
    const spot = getSpot(visit.challengeKey, visit.spotId)
    if (!spot) return []
    const arrivedAt = visit.arrivedAt ?? visit.at
    return [{
      id: visitKey(visit),
      lat: spot.lat,
      lng: spot.lng,
      radiusM: spot.radiusM,
      from: startOfDay(arrivedAt),
      to: endOfDay(visit.leftAt ?? arrivedAt),
    }]
  })
  if (places.length === 0) return []
  const [year, monthNumber] = month.split('-').map(Number)
  const from = new Date(year, monthNumber - 1, 1).getTime()
  const to = new Date(year, monthNumber, 1).getTime() - 1
  const { photos } = await VisitPhotos.findPhotos({ from, to, places })
  return photos.map((photo) => ({ ...photo, url: Capacitor.convertFileSrc(photo.uri) }))
}

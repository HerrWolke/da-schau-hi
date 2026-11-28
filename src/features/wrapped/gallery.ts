import { Capacitor, registerPlugin } from '@capacitor/core'
import type { Visit } from '@/state/model'

export type GalleryAccess = 'granted' | 'limited' | 'prompt' | 'denied'

interface PhotoWindow {
  id: string
  from: number
  to: number
}

interface GalleryPhoto {
  windowId: string
  uri: string
  takenAt: number
  thumbnail: string | null
}

// App-local plugin: android/app/src/main/java/de/daschauhi/app/VisitPhotosPlugin.java
interface VisitPhotosPlugin {
  checkAccess(): Promise<{ access: GalleryAccess }>
  requestAccess(): Promise<{ access: GalleryAccess }>
  findPhotos(options: { windows: PhotoWindow[] }): Promise<{ photos: GalleryPhoto[] }>
}

const VisitPhotos = registerPlugin<VisitPhotosPlugin>('VisitPhotos')

const MINUTE = 60_000
const MARGIN = 15 * MINUTE
/** Visits without a known departure (manual, demo, or still there) count as one hour long. */
const ASSUMED_STAY = 60 * MINUTE

export const visitKey = (visit: Pick<Visit, 'challengeId' | 'spotId'>) => `${visit.challengeId}:${visit.spotId}`

function photoWindow(visit: Visit): PhotoWindow {
  const arrivedAt = visit.arrivedAt ?? visit.at
  const leftAt = visit.leftAt ?? arrivedAt + ASSUMED_STAY
  return { id: visitKey(visit), from: arrivedAt - MARGIN, to: leftAt + MARGIN }
}

export const supportsGallery = Capacitor.isPluginAvailable('VisitPhotos')

export async function galleryAccess(): Promise<GalleryAccess> {
  return (await VisitPhotos.checkAccess()).access
}

export async function requestGalleryAccess(): Promise<GalleryAccess> {
  return (await VisitPhotos.requestAccess()).access
}

export async function findVisitPhotos(visits: Visit[]) {
  if (visits.length === 0) return []
  const { photos } = await VisitPhotos.findPhotos({ windows: visits.map(photoWindow) })
  return photos.map((photo) => ({
    ...photo,
    url: Capacitor.convertFileSrc(photo.uri),
  }))
}

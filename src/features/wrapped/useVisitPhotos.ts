import { useCallback, useEffect, useState } from 'react'
import type { Visit } from '@/state/model'
import { findVisitPhotos, galleryAccess, requestGalleryAccess, supportsGallery, visitKey, type GalleryAccess } from './gallery'

export interface VisitPhoto {
  key: string
  challengeKey: string
  spotId: string
  takenAt: number
  /** Small image for thumbnails; falls back to the full image. */
  thumbnail: string
  full: string
}

const canRead = (access: GalleryAccess) => access === 'granted' || access === 'limited'

/** Check-in photos plus, in the Android app, gallery photos from the month taken at one of the visited spots. */
export function useVisitPhotos(month: string, visits: Visit[]) {
  const [access, setAccess] = useState<GalleryAccess | null>(null)
  const [galleryPhotos, setGalleryPhotos] = useState<VisitPhoto[]>([])
  const [searching, setSearching] = useState(supportsGallery)

  const loadGallery = useCallback(async () => {
    const visitsByKey = new Map(visits.map((visit) => [visitKey(visit), visit]))
    const found = await findVisitPhotos(month, visits)
    setGalleryPhotos(
      found.flatMap((photo) => {
        const visit = visitsByKey.get(photo.placeId)
        if (!visit) return []
        return [
          {
            key: photo.uri,
            challengeKey: visit.challengeKey,
            spotId: visit.spotId,
            takenAt: photo.takenAt,
            thumbnail: photo.thumbnail ?? photo.url,
            full: photo.url,
          },
        ]
      }),
    )
  }, [month, visits])

  useEffect(() => {
    if (!supportsGallery) return
    let cancelled = false
    galleryAccess().then((current) => {
      if (cancelled) return
      setAccess(current)
      if (!canRead(current)) return setSearching(false)
      loadGallery()
        .catch(() => setGalleryPhotos([]))
        .finally(() => !cancelled && setSearching(false))
    })
    return () => {
      cancelled = true
    }
  }, [loadGallery])

  const requestAccess = async () => {
    const answer = await requestGalleryAccess()
    setAccess(answer)
    if (!canRead(answer)) return
    setSearching(true)
    await loadGallery().finally(() => setSearching(false))
  }

  const checkInPhotos: VisitPhoto[] = visits.flatMap((visit) =>
    visit.photo
      ? [
          {
            key: `checkin:${visitKey(visit)}`,
            challengeKey: visit.challengeKey,
            spotId: visit.spotId,
            takenAt: visit.at,
            thumbnail: visit.photo,
            full: visit.photo,
          },
        ]
      : [],
  )

  return {
    photos: [...checkInPhotos, ...galleryPhotos].sort((earlier, later) => earlier.takenAt - later.takenAt),
    /** null outside the Android app, where only check-in photos exist. */
    access,
    /** True while the gallery is being scanned, so the UI doesn't flash "no photos". */
    searching,
    requestAccess,
  }
}

export type VisitPhotos = ReturnType<typeof useVisitPhotos>

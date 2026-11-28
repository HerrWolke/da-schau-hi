import { useCallback, useEffect, useState } from 'react'
import type { Visit } from '@/state/model'
import { findVisitPhotos, galleryAccess, requestGalleryAccess, supportsGallery, visitKey, type GalleryAccess } from './gallery'

export interface VisitPhoto {
  key: string
  challengeId: string
  spotId: string
  takenAt: number
  /** Small image for thumbnails; falls back to the full image. */
  thumbnail: string
  full: string
}

const canRead = (access: GalleryAccess) => access === 'granted' || access === 'limited'

/** Check-in photos plus, in the Android app, gallery photos taken while the user was at a spot. */
export function useVisitPhotos(visits: Visit[]) {
  const [access, setAccess] = useState<GalleryAccess | null>(null)
  const [galleryPhotos, setGalleryPhotos] = useState<VisitPhoto[]>([])

  const loadGallery = useCallback(async () => {
    const visitsByKey = new Map(visits.map((visit) => [visitKey(visit), visit]))
    const found = await findVisitPhotos(visits)
    setGalleryPhotos(
      found.flatMap((photo) => {
        const visit = visitsByKey.get(photo.windowId)
        if (!visit) return []
        return [
          {
            key: photo.uri,
            challengeId: visit.challengeId,
            spotId: visit.spotId,
            takenAt: photo.takenAt,
            thumbnail: photo.thumbnail ?? photo.url,
            full: photo.url,
          },
        ]
      }),
    )
  }, [visits])

  useEffect(() => {
    if (!supportsGallery) return
    let cancelled = false
    galleryAccess().then((current) => {
      if (cancelled) return
      setAccess(current)
      if (canRead(current)) loadGallery().catch(() => setGalleryPhotos([]))
    })
    return () => {
      cancelled = true
    }
  }, [loadGallery])

  const requestAccess = async () => {
    const answer = await requestGalleryAccess()
    setAccess(answer)
    if (canRead(answer)) await loadGallery()
  }

  const checkInPhotos: VisitPhoto[] = visits.flatMap((visit) =>
    visit.photo
      ? [
          {
            key: `checkin:${visitKey(visit)}`,
            challengeId: visit.challengeId,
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
    requestAccess,
  }
}

export type VisitPhotos = ReturnType<typeof useVisitPhotos>

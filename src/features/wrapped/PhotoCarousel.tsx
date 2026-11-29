import { getSpot } from '@/data'
import { formatDay } from '@/lib/format'
import type { VisitPhoto } from './useVisitPhotos'

export function photoCaption(photo: VisitPhoto): string {
  return getSpot(photo.challengeKey, photo.spotId)?.name ?? 'Your visit'
}

export function PhotoCarousel({ photos, onOpen }: { photos: VisitPhoto[]; onOpen: (index: number) => void }) {
  return (
    <ul className="-mx-page flex snap-x snap-mandatory scroll-px-page gap-3 overflow-x-auto px-page pb-1 [scrollbar-width:none]">
      {photos.map((photo, index) => (
        <li key={photo.key} className="w-[72%] shrink-0 snap-start">
          <button type="button" onClick={() => onOpen(index)} className="block w-full text-left">
            <img
              src={photo.full}
              alt={`Your photo at ${photoCaption(photo)}`}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full rounded-card bg-surface-muted object-cover"
            />
            <span className="mt-2 block truncate leading-snug font-semibold">{photoCaption(photo)}</span>
            <span className="block text-sm text-muted">{formatDay(photo.takenAt)}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

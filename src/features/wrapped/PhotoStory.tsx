import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { getChallenge, getSpot } from '@/data'
import { Pictogram } from '@/components/Pictogram'
import { formatDay } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { VisitPhoto } from './useVisitPhotos'

const SWIPE_DISTANCE = 40
const TAP_SLOP = 10
const TAP_MAX_MS = 250

export function photoCaption(photo: VisitPhoto): string {
  return getSpot(photo.challengeKey, photo.spotId)?.name ?? 'Your visit'
}

/** Stories-style viewer: one photo at a time, auto-advancing; tap a side or swipe to move, hold to pause. */
export function PhotoStory({ photos, className }: { photos: VisitPhoto[]; className?: string }) {
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const press = useRef<{ x: number; y: number; at: number } | null>(null)
  const photo = photos[Math.min(index, photos.length - 1)]
  const challenge = getChallenge(photo.challengeKey)
  const playState = { animationPlayState: held ? 'paused' : 'running' } as const

  const show = (next: number) => setIndex((next + photos.length) % photos.length)

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    press.current = { x: event.clientX, y: event.clientY, at: Date.now() }
    setHeld(true)
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    setHeld(false)
    const start = press.current
    press.current = null
    if (!start) return
    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) > SWIPE_DISTANCE && Math.abs(deltaX) > Math.abs(deltaY)) {
      show(index + (deltaX < 0 ? 1 : -1))
      return
    }
    const tapped = Math.abs(deltaX) < TAP_SLOP && Math.abs(deltaY) < TAP_SLOP && Date.now() - start.at < TAP_MAX_MS
    if (!tapped) return
    const bounds = event.currentTarget.getBoundingClientRect()
    show(index + (event.clientX - bounds.left < bounds.width / 3 ? -1 : 1))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') show(index + 1)
    if (event.key === 'ArrowLeft') show(index - 1)
  }

  return (
    <div
      role="group"
      aria-roledescription="slideshow"
      aria-label={`Photo ${index + 1} of ${photos.length}: ${photoCaption(photo)}`}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        press.current = null
        setHeld(false)
      }}
      onKeyDown={onKeyDown}
      onContextMenu={(event) => event.preventDefault()}
      className={cn('relative touch-pan-y overflow-hidden bg-scrim text-on-scrim select-none', className)}
    >
      <img
        key={photo.key}
        src={photo.full}
        alt={`Your photo at ${photoCaption(photo)}`}
        draggable={false}
        style={playState}
        className="absolute inset-0 size-full animate-story-photo object-cover motion-reduce:animate-none"
      />

      <div className="absolute inset-x-3 top-3 flex gap-1" aria-hidden="true">
        {photos.map((segment, segmentIndex) => (
          <span key={segment.key} className="h-[3px] flex-1 overflow-hidden rounded-pill bg-on-scrim/35">
            {segmentIndex < index && <span className="block size-full bg-on-scrim" />}
            {segmentIndex === index && (
              <span
                key={index}
                style={playState}
                onAnimationEnd={() => photos.length > 1 && show(index + 1)}
                className="block size-full origin-left animate-story-progress bg-on-scrim"
              />
            )}
          </span>
        ))}
      </div>

      <div
        key={`caption:${photo.key}`}
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-scrim/90 via-scrim/45 to-transparent px-page pt-24 pb-5 duration-300 animate-in fade-in motion-reduce:animate-none"
      >
        {challenge && (
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            <Pictogram challenge={challenge} className="size-4 shrink-0 text-reward" />
            <span className="min-w-0">{challenge.title}</span>
          </p>
        )}
        <p className="mt-1.5 font-display text-[26px] leading-[1.1]">{photoCaption(photo)}</p>
        <p className="mt-1 text-sm opacity-80">{formatDay(photo.takenAt)}</p>
      </div>
    </div>
  )
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

export interface LightboxPhoto {
  key: string
  src: string
  caption: string
}

/** Full-screen photo viewer; swipe sideways between photos. */
export function Lightbox({ photos, startIndex, onClose }: { photos: LightboxPhoto[]; startIndex: number; onClose: () => void }) {
  const scroller = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(startIndex)
  const current = photos[index] ?? photos[0]

  useLayoutEffect(() => {
    const element = scroller.current
    if (element) element.scrollLeft = startIndex * element.clientWidth
  }, [startIndex])

  useEffect(() => {
    // Capture phase: Escape must close only the photo, not the dialog underneath.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [onClose])

  const onScroll = () => {
    const element = scroller.current
    if (element) setIndex(Math.round(element.scrollLeft / element.clientWidth))
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current?.caption ?? 'Photo'}
      className="fixed inset-0 z-50 flex flex-col bg-scrim text-on-scrim duration-200 animate-in fade-in motion-reduce:animate-none"
    >
      <div className="box-content flex h-topbar shrink-0 items-center justify-between px-page pt-[env(safe-area-inset-top)]">
        <span className="text-sm tabular-nums opacity-80">
          {photos.length > 1 && `${index + 1} / ${photos.length}`}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo"
          autoFocus
          className="-mr-2.5 flex size-11 items-center justify-center rounded-pill"
        >
          <X className="size-6" />
        </button>
      </div>

      <div
        ref={scroller}
        onScroll={onScroll}
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none]"
      >
        {photos.map((photo) => (
          <div key={photo.key} className="flex w-full shrink-0 snap-center items-center justify-center">
            <img src={photo.src} alt={photo.caption} decoding="async" className="max-h-full max-w-full object-contain" />
          </div>
        ))}
      </div>

      <p className="shrink-0 px-page pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] text-center font-semibold">
        {current?.caption}
      </p>
    </div>
  )
}

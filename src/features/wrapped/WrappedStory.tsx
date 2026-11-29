import { useCallback, useState } from 'react'
import { X } from 'lucide-react'
import { Lightbox } from '@/components/Lightbox'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { KindlSlide, type KindlPicks } from './KindlSlide'
import { PlacesSlide } from './PlacesSlide'
import { photoCaption } from './PhotoCarousel'
import { RecapSlide } from './RecapSlide'
import { ShareSlide } from './ShareSlide'
import { recapResult } from '@/state/recap'
import { useRecap } from './useRecap'
import { useVisitPhotos, type VisitPhoto } from './useVisitPhotos'

const SLIDE_COUNT = 4
const KINDL_SLIDE = 2

export function WrappedStory() {
  const { wrappedOpen, closeWrapped } = useApp()
  return (
    <Dialog open={wrappedOpen} onOpenChange={(open) => !open && closeWrapped()}>
      <DialogContent className="surface-inverse top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-surface p-0 text-foreground shadow-none ring-0 sm:left-1/2 sm:max-w-content sm:-translate-x-1/2">
        {wrappedOpen && <Story />}
      </DialogContent>
    </Dialog>
  )
}

function Story() {
  const { state, closeWrapped, submitKindls } = useApp()
  const [slide, setSlide] = useState(0)
  const [kindlPicks, setKindlPicks] = useState<KindlPicks>({})
  const recap = useRecap()
  const visitPhotos = useVisitPhotos(recap.month, recap.visits)
  const [lightbox, setLightbox] = useState<{ photos: VisitPhoto[]; startIndex: number } | null>(null)
  const closeLightbox = useCallback(() => setLightbox(null), [])
  const awards = Object.entries(kindlPicks).flatMap(([challengeKey, spotIds]) =>
    spotIds.map((spotId) => ({ challengeKey, spotId })),
  )
  const hasVisits = recap.challenges.some((entry) => entry.visitedSpotIds.size > 0)
  const voting = slide === KINDL_SLIDE && hasVisits && !recapResult(state)
  const lastSlide = slide === SLIDE_COUNT - 1

  const onPrimary = () => {
    if (voting) submitKindls(awards)
    else if (lastSlide) closeWrapped()
    else setSlide(slide + 1)
  }

  let primaryLabel = lastSlide ? 'Done' : 'Next'
  if (voting) primaryLabel = awards.length === 0 ? 'Pick a spot first' : `Send ${awards.length} Kindl`

  return (
    <>
      <div className="box-content flex h-topbar shrink-0 items-center gap-3 px-page pt-[calc(env(safe-area-inset-top)+0.5rem)]">
        <div className="flex flex-1 gap-1.5" aria-label={`Slide ${slide + 1} of ${SLIDE_COUNT}`}>
          {Array.from({ length: SLIDE_COUNT }, (_, index) => (
            <span key={index} className={cn('h-1 flex-1 rounded-pill transition-colors', index <= slide ? 'bg-reward' : 'bg-subtle')} />
          ))}
        </div>
        <button
          type="button"
          onClick={closeWrapped}
          aria-label="Close"
          className="-mr-2.5 flex size-11 shrink-0 items-center justify-center rounded-pill text-muted active:bg-surface-muted"
        >
          <X className="size-6" />
        </button>
      </div>

      <div
        key={slide}
        className="min-h-0 flex-1 overflow-y-auto px-page pt-2 pb-section duration-300 animate-in fade-in slide-in-from-right-4 motion-reduce:animate-none"
      >
        {slide === 0 && (
          <RecapSlide
            visitPhotos={visitPhotos}
            onOpenPhoto={(startIndex) => setLightbox({ photos: visitPhotos.photos, startIndex })}
          />
        )}
        {slide === 1 && <PlacesSlide />}
        {slide === KINDL_SLIDE && (
          <KindlSlide
            picks={kindlPicks}
            onChange={setKindlPicks}
            photos={visitPhotos.photos}
            onOpenPhotos={(photos) => setLightbox({ photos, startIndex: 0 })}
          />
        )}
        {slide === 3 && <ShareSlide visitPhotos={visitPhotos} />}
      </div>

      <div className="flex shrink-0 gap-3 border-t border-subtle px-page pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        {slide > 0 && (
          <Button
            variant="ghost"
            className="h-12 rounded-control px-5 text-base text-muted hover:bg-surface-muted hover:text-foreground"
            onClick={() => setSlide(slide - 1)}
          >
            Back
          </Button>
        )}
        <Button size="cta" variant="reward" className="flex-1" disabled={voting && awards.length === 0} onClick={onPrimary}>
          {primaryLabel}
        </Button>
      </div>

      {lightbox && (
        <Lightbox
          photos={lightbox.photos.map((photo) => ({ key: photo.key, src: photo.full, caption: photoCaption(photo) }))}
          startIndex={lightbox.startIndex}
          onClose={closeLightbox}
        />
      )}
    </>
  )
}

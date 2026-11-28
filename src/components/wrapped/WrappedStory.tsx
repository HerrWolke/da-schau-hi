import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { activeChallenges } from '@/state/model'
import { KindlSlide, PlacesSlide, RecapSlide, ShareSlide, type KindlPicks } from './WrappedSlides'

const SLIDE_COUNT = 4

/** Month-End Wrapped: recap → new places → Kindl vote → share card. Full-screen on deep blue. */
export function WrappedStory() {
  const { wrappedOpen, closeWrapped } = useApp()
  return (
    <Dialog open={wrappedOpen} onOpenChange={(open) => !open && closeWrapped()}>
      <DialogContent
        showCloseButton={false}
        className="surface-inverse bg-surface text-foreground top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 ring-0 sm:left-1/2 sm:max-w-content sm:-translate-x-1/2"
      >
        {wrappedOpen && <Story />}
      </DialogContent>
    </Dialog>
  )
}

function Story() {
  const { state, closeWrapped, submitKindls } = useApp()
  const [slide, setSlide] = useState(0)
  const [kindlPicks, setKindlPicks] = useState<KindlPicks>({})
  const picked = Object.entries(kindlPicks).flatMap(([challengeId, spotIds]) =>
    spotIds.map((spotId) => ({ challengeId, spotId })),
  )
  const canVote = activeChallenges(state).some((a) => a.visitedSpotIds.size > 0)
  const voting = slide === 2 && canVote && !state.wrapped

  const next = () => setSlide((s) => Math.min(SLIDE_COUNT - 1, s + 1))

  return (
    <>
      <div className="flex h-topbar shrink-0 items-center gap-3 px-page pt-[env(safe-area-inset-top)]">
        {/* Progress as tally strokes: one per slide. */}
        <div className="flex flex-1 gap-1.5" aria-label={`Slide ${slide + 1} of ${SLIDE_COUNT}`}>
          {Array.from({ length: SLIDE_COUNT }, (_, n) => (
            <span key={n} className={cn('h-1 flex-1 rounded-pill transition-colors', n <= slide ? 'bg-reward' : 'bg-subtle')} />
          ))}
        </div>
        <button type="button" onClick={closeWrapped} aria-label="Close" className="-mr-1 p-1 text-muted">
          <X className="size-6" />
        </button>
      </div>

      <div
        key={slide}
        className="min-h-0 flex-1 overflow-y-auto px-page pt-2 pb-section duration-300 animate-in fade-in slide-in-from-right-4 motion-reduce:animate-none"
      >
        {slide === 0 && <RecapSlide />}
        {slide === 1 && <PlacesSlide />}
        {slide === 2 && <KindlSlide picks={kindlPicks} onChange={setKindlPicks} />}
        {slide === 3 && <ShareSlide />}
      </div>

      <div className="flex shrink-0 gap-3 border-t border-subtle px-page pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        {slide > 0 && (
          <Button variant="ghost" className="h-12 rounded-control px-5 text-base text-muted hover:bg-surface-muted hover:text-foreground" onClick={() => setSlide(slide - 1)}>
            Back
          </Button>
        )}
        <Button
          className="h-12 flex-1 rounded-control bg-reward text-base font-semibold text-on-reward hover:bg-reward/90"
          disabled={voting && picked.length === 0}
          onClick={() => {
            if (voting) submitKindls(picked)
            else if (slide === SLIDE_COUNT - 1) closeWrapped()
            else next()
          }}
        >
          {voting
            ? picked.length === 0
              ? 'Pick a spot first'
              : `Send ${picked.length} Kindl`
            : slide === SLIDE_COUNT - 1
              ? 'Done'
              : 'Next'}
        </Button>
      </div>
    </>
  )
}

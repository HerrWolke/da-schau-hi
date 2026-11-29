import { useRef, useState } from 'react'
import { ImageIcon, Share2 } from 'lucide-react'
import { DialogTitle } from '@/components/ui/dialog'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { APP_NAME } from '@/components/Wordmark'
import { formatDay, monthName } from '@/lib/format'
import { shareImage } from '@/lib/share'
import { cn } from '@/lib/utils'
import { photoCaption } from './PhotoStory'
import { MemoryCard, NumbersCard, TopSpotsCard } from './RecapCards'
import { renderCard } from './renderCard'
import { topSpots } from './topSpots'
import { useRecap } from './useRecap'
import type { VisitPhotos } from './useVisitPhotos'

const CARD_NAMES = ['numbers', 'top-spots', 'memory']
const MEMORY_CARD = 2
const TOP_SPOTS_SHOWN = 5

export function ShareSlide({ visitPhotos: { photos } }: { visitPhotos: VisitPhotos }) {
  const recap = useRecap()
  const { challenges: active, completed, keptPlaces, kindlsGiven } = recap
  const month = monthName(recap.month)
  const scroller = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const [current, setCurrent] = useState(0)
  const [memoryKey, setMemoryKey] = useState<string | null>(null)
  const [pickingMemory, setPickingMemory] = useState(false)
  const [status, setStatus] = useState<'idle' | 'rendering' | 'downloaded' | 'failed'>('idle')
  const memory = photos.find((photo) => photo.key === memoryKey) ?? photos.at(-1)

  const cardRef = (index: number) => (card: HTMLDivElement | null) => {
    cards.current[index] = card
  }

  const showCard = (index: number) => cards.current[index]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })

  const onScroll = () => {
    const [first, second] = cards.current
    if (!scroller.current || !first || !second) return
    setCurrent(Math.round(scroller.current.scrollLeft / (second.offsetLeft - first.offsetLeft)))
  }

  const share = async () => {
    const card = cards.current[current]
    if (!card) return
    setStatus('rendering')
    try {
      const image = await renderCard(card)
      const outcome = await shareImage(image, `${APP_NAME}-${recap.month}-${CARD_NAMES[current]}.jpg`, `My ${month} on ${APP_NAME}`)
      setStatus(outcome === 'downloaded' ? 'downloaded' : 'idle')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <div className="space-y-4">
      <DialogTitle className="sr-only">Share your {month}</DialogTitle>

      <div
        ref={scroller}
        onScroll={onScroll}
        className="-mx-page flex snap-x snap-mandatory gap-4 overflow-x-auto px-[calc(50%-136px)] py-1 [scrollbar-width:none]"
      >
        <NumbersCard
          cardRef={cardRef(0)}
          active={active}
          done={completed.length}
          visits={recap.visits.length}
          month={recap.month}
          newPlaces={keptPlaces}
          kindlsGiven={kindlsGiven}
        />
        <TopSpotsCard cardRef={cardRef(1)} month={recap.month} spots={topSpots(recap.visits, recap.result?.kindls ?? [], photos, TOP_SPOTS_SHOWN)} />
        <MemoryCard cardRef={cardRef(MEMORY_CARD)} month={recap.month} photo={memory} />
      </div>

      <div className="flex justify-center gap-1" role="group" aria-label="Recap cards">
        {CARD_NAMES.map((name, index) => (
          <button
            key={name}
            type="button"
            onClick={() => showCard(index)}
            aria-label={`Show card ${index + 1}`}
            aria-current={index === current}
            className="flex size-6 items-center justify-center"
          >
            <span className={cn('h-1.5 rounded-pill transition-all', index === current ? 'w-5 bg-reward' : 'w-1.5 bg-track')} />
          </button>
        ))}
      </div>

      <div className="flex justify-center gap-3">
        {current === MEMORY_CARD && photos.length > 1 && (
          <button
            type="button"
            onClick={() => setPickingMemory(true)}
            className="flex items-center gap-2 rounded-pill border border-subtle px-4 py-2.5 font-semibold transition-transform duration-100 active:scale-[0.97]"
          >
            <ImageIcon className="size-4" />
            Change photo
          </button>
        )}
        <button
          type="button"
          onClick={share}
          disabled={status === 'rendering'}
          className="flex items-center gap-2 rounded-pill border border-subtle px-5 py-2.5 font-semibold transition-transform duration-100 active:scale-[0.97] disabled:opacity-60"
        >
          <Share2 className="size-4" />
          {status === 'rendering' ? 'Preparing your card' : `Share my ${month}`}
        </button>
      </div>
      {status === 'downloaded' && <p className="text-center text-sm text-muted">Saved to your downloads</p>}
      {status === 'failed' && <p className="text-center text-sm text-muted">Couldn’t create the image. Try again.</p>}

      <Drawer open={pickingMemory} onOpenChange={setPickingMemory} showSwipeHandle>
        <DrawerContent className="mx-auto max-w-content rounded-t-sheet">
          <DrawerHeader className="px-page group-data-[swipe-axis=y]/drawer-popup:text-left">
            <DrawerTitle className="font-display text-xl">Pick your memory</DrawerTitle>
            <DrawerDescription>The photo on your memory card.</DrawerDescription>
          </DrawerHeader>
          <ul className="grid grid-cols-3 gap-2 overflow-y-auto px-page pt-1 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
            {photos.map((photo) => (
              <li key={photo.key}>
                <button
                  type="button"
                  aria-pressed={photo.key === memory?.key}
                  aria-label={`Use your photo from ${photoCaption(photo)}, ${formatDay(photo.takenAt)}`}
                  onClick={() => {
                    setMemoryKey(photo.key)
                    setPickingMemory(false)
                  }}
                  className={cn(
                    'block aspect-square w-full overflow-hidden rounded-control ring-offset-2 ring-offset-surface transition-shadow',
                    photo.key === memory?.key && 'ring-3 ring-reward',
                  )}
                >
                  <img src={photo.thumbnail} alt="" loading="lazy" className="size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

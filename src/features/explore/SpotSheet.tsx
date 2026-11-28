import { Map as MapIcon } from 'lucide-react'
import { KindlIcon } from '@/components/KindlIcon'
import { Pictogram } from '@/components/Pictogram'
import { buttonVariants } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { monthLabel, withCount } from '@/lib/format'
import { mapsLinkTarget, mapsUrl } from '@/lib/maps'
import { useApp } from '@/state/context'
import { timeframeOf } from './filters'
import { KindlShareRing } from './KindlShareRing'
import { gaveKindl, MIN_VISITS_TO_RANK, type SpotStanding } from './leaderboard'

interface SpotSheetProps {
  standing: SpotStanding | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SpotSheet({ standing, open, onOpenChange }: SpotSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-content rounded-t-sheet">
        {standing && <SpotDetail standing={standing} />}
      </DrawerContent>
    </Drawer>
  )
}

function SpotDetail({ standing }: { standing: SpotStanding }) {
  const { state } = useApp()
  const { spot, challenge } = standing
  const yourKindl = gaveKindl(state.communitySubmissions, challenge.id, spot.id)
  const ranThen = timeframeOf(challenge) === 'past' ? ` (ran in ${monthLabel(challenge.month)})` : ''

  return (
    <div className="overflow-y-auto px-page pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <DrawerHeader className="px-0 group-data-[swipe-axis=y]/drawer-popup:text-left">
        <DrawerTitle className="font-display text-2xl leading-tight">{spot.name}</DrawerTitle>
        <DrawerDescription className="text-[15px] text-muted">{spot.district}</DrawerDescription>
      </DrawerHeader>

      <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
        <Pictogram category={challenge.category} className="size-5 shrink-0 text-brand" />
        <span>
          {challenge.title}
          <span className="font-normal text-muted">{ranThen}</span>
        </span>
      </p>
      <p className="mt-3 text-[15px]">{spot.hint}</p>

      <div className="mt-section flex items-center gap-4 border-y border-subtle py-4">
        <KindlShareRing standing={standing} size={96} stroke={8} numberClassName="text-xl" />
        <div className="min-w-0 text-sm">
          {standing.ranked ? (
            <>
              <p className="font-display text-lg leading-tight">
                {standing.kindls} of {standing.totalVisits} visitors gave it a Kindl
              </p>
              <p className="mt-1 text-muted">Ranked by Kindl share, not crowd size.</p>
            </>
          ) : (
            <>
              <p className="font-display text-lg leading-tight">Not rated yet</p>
              <p className="mt-1 text-muted">
                A spot needs {MIN_VISITS_TO_RANK} visits before its Kindl share counts. This one has{' '}
                {withCount(standing.totalVisits, 'visit')} so far.
              </p>
            </>
          )}
          {yourKindl && (
            <p className="mt-2 flex items-center gap-1.5 font-semibold">
              <KindlIcon className="size-4 text-reward" />
              You gave it a Kindl
            </p>
          )}
        </div>
      </div>

      <a
        href={mapsUrl(spot)}
        target={mapsLinkTarget}
        rel="noreferrer"
        className={buttonVariants({ size: 'cta', className: 'mt-section' })}
      >
        <MapIcon className="size-5" />
        Open in Maps
      </a>
    </div>
  )
}

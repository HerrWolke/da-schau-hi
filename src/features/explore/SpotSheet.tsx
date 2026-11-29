import { Map as MapIcon } from 'lucide-react'
import { KindlIcon } from '@/components/KindlIcon'
import { Pictogram } from '@/components/Pictogram'
import { Button, buttonVariants } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { withCount } from '@/lib/format'
import { mapsLinkTarget, mapsUrl } from '@/lib/maps'
import { useApp } from '@/state/context'
import { gaveKindl, MIN_VISITS_TO_RANK, type SpotStanding } from './leaderboard'
import { RankBadge } from './StandingRow'
import { kindlVotesCopy } from './votes'

interface SpotSheetProps {
  standing: SpotStanding | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenPremise: (challengeKey: string) => void
}

export function SpotSheet({ standing, open, onOpenChange, onOpenPremise }: SpotSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-content rounded-t-sheet">
        {standing && (
          <SpotDetail
            standing={standing}
            onOpenPremise={(challengeKey) => {
              onOpenChange(false)
              onOpenPremise(challengeKey)
            }}
          />
        )}
      </DrawerContent>
    </Drawer>
  )
}

function SpotDetail({ standing, onOpenPremise }: { standing: SpotStanding; onOpenPremise: (challengeKey: string) => void }) {
  const { state } = useApp()
  const { spot, challenge } = standing
  const yourKindl = gaveKindl(state.communitySubmissions, challenge.key, spot.id)

  return (
    <div className="overflow-y-auto px-page pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <DrawerHeader className="px-0 group-data-[swipe-axis=y]/drawer-popup:text-left">
        <DrawerTitle className="font-display text-2xl leading-tight">{spot.name}</DrawerTitle>
        <DrawerDescription className="text-[15px] text-muted">{spot.district}</DrawerDescription>
      </DrawerHeader>
      {spot.hint && <p className="mt-3 text-[15px]">{spot.hint}</p>}

      <div className="mt-section rounded-card bg-surface-muted p-card">
        <p className="flex items-center gap-2 font-semibold">
          <Pictogram category={challenge.category} className="size-5 shrink-0 text-brand" />
          {challenge.title}
        </p>
        <p className="mt-1 text-sm text-muted">{challenge.subtitle}</p>

        <div className="mt-4 flex items-center gap-3">
          {standing.ranked ? (
            <>
              <RankBadge rank={standing.premiseRank} className="size-12 text-2xl" />
              <div className="min-w-0 text-sm">
                <p className="font-display text-lg leading-tight">#{standing.premiseRank} in this challenge</p>
                <p className="mt-0.5 flex items-center gap-1.5">
                  <KindlIcon className="size-4 shrink-0 text-reward" />
                  {kindlVotesCopy(standing)}
                </p>
              </div>
            </>
          ) : (
            <div className="text-sm">
              <p className="font-display text-lg leading-tight">Not rated yet</p>
              <p className="mt-0.5 text-muted">
                A spot gets a rank after {MIN_VISITS_TO_RANK} visits. This one has {withCount(standing.totalVisits, 'visit')}{' '}
                so far.
              </p>
            </div>
          )}
        </div>
        {standing.ranked && (
          <p className="mt-3 text-sm text-muted">
            Explorers get one Kindl for every three spots they visit, so winning over even one visitor in three makes a
            spot a favourite.
          </p>
        )}
        {yourKindl && (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
            <KindlIcon className="size-4 text-reward" />
            You gave it a Kindl
          </p>
        )}
        <Button variant="ghost" className="mt-2 -ml-2 h-10 px-2 text-[15px] font-semibold text-brand" onClick={() => onOpenPremise(challenge.key)}>
          See the whole challenge
        </Button>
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

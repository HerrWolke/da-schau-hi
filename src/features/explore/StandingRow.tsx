import { ChevronRight } from 'lucide-react'
import { KindlIcon } from '@/components/KindlIcon'
import { Crest } from '@/components/Crest'
import { Pictogram } from '@/components/Pictogram'
import { cn } from '@/lib/utils'
import { MIN_VISITS_TO_RANK, type SpotStanding } from './leaderboard'
import { kindlVotesCopy } from './votes'

const PODIUM = 3

export function RankBadge({ rank, className }: { rank?: number; className?: string }) {
  const podium = rank !== undefined && rank <= PODIUM
  return (
    <span
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-pill font-display text-lg leading-none tabular-nums',
        podium && 'bg-reward text-on-reward ring-[1.5px] ring-on-reward/20 ring-inset',
        !podium && rank !== undefined && 'border border-subtle text-muted',
        className,
      )}
    >
      {rank}
    </span>
  )
}

interface StandingRowProps {
  standing: SpotStanding
  /** Position in this list; unrated spots get none. */
  rank?: number
  yourKindl: boolean
  showPremise: boolean
  onOpen: (standing: SpotStanding) => void
  onOpenPremise: (challengeKey: string) => void
}

export function StandingRow({ standing, rank, yourKindl, showPremise, onOpen, onOpenPremise }: StandingRowProps) {
  const { spot, challenge } = standing
  return (
    <div className="relative isolate flex items-start gap-3 py-3.5">
      <RankBadge rank={standing.ranked ? rank : undefined} />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onOpen(standing)}
          className="block w-full text-left after:absolute after:-inset-x-2 after:inset-y-0 after:-z-10 after:rounded-control after:transition-colors active:after:bg-surface-muted"
        >
          <span className="flex items-start gap-1.5 leading-snug font-semibold">
            <span>{spot.name}</span>
            {yourKindl && (
              <span className="flex shrink-0 items-center pt-0.5 text-reward" title="You gave this a Kindl">
                <KindlIcon className="size-4" />
                <span className="sr-only">You gave this a Kindl</span>
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-sm text-muted">{spot.district}</span>
        </button>
        <p className="mt-1 flex items-center gap-1.5 text-sm">
          {standing.ranked ? (
            <>
              <KindlIcon className="size-4 shrink-0 text-reward" />
              <span className="tabular-nums">{kindlVotesCopy(standing)}</span>
            </>
          ) : (
            <span className="text-muted tabular-nums">
              Not rated yet, {standing.totalVisits} of {MIN_VISITS_TO_RANK} visits
            </span>
          )}
        </p>
        {showPremise && (
          <PremisePill standing={standing} onOpen={() => onOpenPremise(challenge.key)} />
        )}
      </div>
      <ChevronRight className="mt-2 size-5 shrink-0 text-muted" />
    </div>
  )
}

function PremisePill({ standing: { challenge, premiseRank }, onOpen }: { standing: SpotStanding; onOpen: () => void }) {
  const top = premiseRank === 1
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        'relative mt-2.5 inline-flex max-w-full items-start gap-2 rounded-control border bg-surface py-1.5 pr-3 pl-1.5 text-left text-sm transition-[transform,background-color] duration-100 active:scale-[0.97]',
        top ? 'border-reward active:bg-reward/20' : 'border-subtle active:bg-surface-muted',
      )}
    >
      <Crest tone={top ? 'reward' : 'brand'} className="w-5">
        <Pictogram challenge={challenge} className="size-3" />
      </Crest>
      <span className="pt-px leading-snug font-semibold text-brand">
        {premiseRank !== undefined && <span className="font-display text-foreground tabular-nums">#{premiseRank} </span>}
        {premiseRank !== undefined && 'in '}
        {challenge.title}
      </span>
    </button>
  )
}

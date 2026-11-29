import { ChevronRight } from 'lucide-react'
import { KindlIcon } from '@/components/KindlIcon'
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
        podium ? 'bg-reward text-on-reward' : 'text-muted',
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
          <span className="flex items-center gap-1.5 leading-snug font-semibold">
            <span className="truncate">{spot.name}</span>
            {yourKindl && (
              <span className="flex shrink-0 items-center text-reward" title="You gave this a Kindl">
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
          <button
            type="button"
            onClick={() => onOpenPremise(challenge.key)}
            className="relative mt-2 inline-flex max-w-full items-center gap-1.5 rounded-pill bg-surface-muted py-1 pr-3 pl-2 text-sm font-semibold text-brand"
          >
            <Pictogram category={challenge.category} className="size-4 shrink-0" />
            <span className="truncate">
              {standing.premiseRank !== undefined && `#${standing.premiseRank} in `}
              {challenge.title}
            </span>
          </button>
        )}
      </div>
      <ChevronRight className="mt-2 size-5 shrink-0 text-muted" />
    </div>
  )
}

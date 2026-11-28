import { ChevronRight } from 'lucide-react'
import { KindlIcon } from '@/components/KindlIcon'
import { pluralWord } from '@/lib/format'
import { cn } from '@/lib/utils'
import { KindlShareRing } from './KindlShareRing'
import type { SpotStanding } from './leaderboard'

interface StandingRowProps {
  standing: SpotStanding
  /** null keeps the rank column empty so unrated rows line up under ranked ones. */
  rank?: number | null
  yourKindl: boolean
  onOpen: (standing: SpotStanding) => void
}

export function StandingRow({ standing, rank, yourKindl, onOpen }: StandingRowProps) {
  return (
    <button type="button" onClick={() => onOpen(standing)} className="tap-row flex items-center gap-3 py-3.5">
      {rank !== undefined && (
        <span className={cn('w-6 shrink-0 text-center font-display text-lg tabular-nums', rank !== 1 && 'text-muted')}>
          {rank}
        </span>
      )}
      <KindlShareRing standing={standing} size={60} stroke={6} numberClassName="text-sm" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 leading-snug font-semibold">
          <span className="truncate">{standing.spot.name}</span>
          {yourKindl && (
            <span className="flex shrink-0 items-center text-reward" title="You gave this a Kindl">
              <KindlIcon className="size-4" />
              <span className="sr-only">You gave this a Kindl</span>
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-sm text-muted">{standing.spot.district}</span>
        <span className="block text-sm text-muted tabular-nums">
          {standing.ranked
            ? `${standing.kindls} ${pluralWord(standing.kindls, 'Kindl')} from ${standing.totalVisits} visits`
            : 'Not rated yet'}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </button>
  )
}

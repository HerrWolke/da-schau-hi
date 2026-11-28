import { KindlIcon } from '@/components/KindlIcon'
import { TallyRing } from '@/components/TallyRing'
import { pluralWord } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { RankedSpot } from './leaderboard'

const SHARE_SEGMENTS = 20

export function RankedSpotRow({ rank, entry, yourKindl }: { rank: number; entry: RankedSpot; yourKindl: boolean }) {
  const percent = Math.round(entry.kindlShare * 100)
  return (
    <div className="flex items-center gap-3 py-3.5">
      <span className={cn('w-6 shrink-0 text-center font-display text-lg tabular-nums', rank > 1 && 'text-muted')}>
        {rank}
      </span>
      <TallyRing
        size={60}
        stroke={6}
        tone="reward"
        groups={[{ total: SHARE_SEGMENTS, filled: Math.round(entry.kindlShare * SHARE_SEGMENTS) }]}
        label={`${percent}% of visitors gave a Kindl`}
      >
        <span className="font-display text-sm leading-none tabular-nums">{percent}%</span>
      </TallyRing>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 leading-snug font-semibold">
          <span className="truncate">{entry.spot.name}</span>
          {yourKindl && (
            <span className="flex shrink-0 items-center text-reward" title="You gave this a Kindl">
              <KindlIcon className="size-4" />
              <span className="sr-only">You gave this a Kindl</span>
            </span>
          )}
        </p>
        <p className="mt-0.5 text-sm text-muted tabular-nums">
          {entry.kindls} {pluralWord(entry.kindls, 'Kindl')} / {entry.totalVisits} visits
        </p>
        <p className="text-sm text-muted">{entry.spot.district}</p>
      </div>
    </div>
  )
}

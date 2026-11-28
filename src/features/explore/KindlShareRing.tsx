import { TallyRing } from '@/components/TallyRing'
import { cn } from '@/lib/utils'
import { MIN_VISITS_TO_RANK, type SpotStanding } from './leaderboard'

const SHARE_SEGMENTS = 20

/** Gold share of Kindls once rated; until then, blue tallies counting towards the visits a rating needs. */
export function KindlShareRing({
  standing,
  size,
  stroke,
  numberClassName,
}: {
  standing: SpotStanding
  size: number
  stroke: number
  numberClassName: string
}) {
  if (!standing.ranked) {
    return (
      <TallyRing
        size={size}
        stroke={stroke}
        groups={[{ total: MIN_VISITS_TO_RANK, filled: standing.totalVisits }]}
        label={`${standing.totalVisits} of ${MIN_VISITS_TO_RANK} visits needed for a rating`}
      >
        <span className={cn('font-display leading-none text-muted tabular-nums', numberClassName)}>
          {standing.totalVisits}/{MIN_VISITS_TO_RANK}
        </span>
      </TallyRing>
    )
  }

  const percent = Math.round(standing.kindlShare * 100)
  return (
    <TallyRing
      size={size}
      stroke={stroke}
      tone="reward"
      groups={[{ total: SHARE_SEGMENTS, filled: Math.round(standing.kindlShare * SHARE_SEGMENTS) }]}
      label={`${percent}% of visitors gave a Kindl`}
    >
      <span className={cn('font-display leading-none tabular-nums', numberClassName)}>{percent}%</span>
    </TallyRing>
  )
}

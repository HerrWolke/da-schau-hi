import type { Challenge } from '@/data'
import { cn } from '@/lib/utils'
import { Pictogram } from './Pictogram'
import { TallyRing } from './TallyRing'

const sizes = {
  sm: { size: 64, stroke: 6, icon: 'size-5', count: 'text-[11px]' },
  md: { size: 84, stroke: 7, icon: 'size-6', count: 'text-xs' },
  lg: { size: 92, stroke: 7, icon: 'size-7', count: 'text-xs' },
}

/** One challenge's progress: tally ring with its pictogram and "2/3" inside. */
export function ChallengeRing({
  challenge,
  visitedCount,
  size = 'sm',
}: {
  challenge: Challenge
  visitedCount: number
  size?: keyof typeof sizes
}) {
  const target = challenge.targetVisits
  const shown = Math.min(visitedCount, target)
  const dimensions = sizes[size]
  return (
    <TallyRing
      size={dimensions.size}
      stroke={dimensions.stroke}
      groups={[{ total: target, filled: visitedCount }]}
      label={`${shown} of ${target} visits`}
    >
      <Pictogram
        category={challenge.category}
        className={cn(dimensions.icon, visitedCount >= target ? 'text-on-reward' : 'text-brand')}
      />
      <span className={cn('mt-0.5 font-semibold tabular-nums', dimensions.count)}>
        {shown}/{target}
      </span>
    </TallyRing>
  )
}

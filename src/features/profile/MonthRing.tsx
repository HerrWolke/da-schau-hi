import { TallyRing, type TallyGroup } from '@/components/TallyRing'
import { withCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import { MONTHLY_GOAL } from '@/state/model'

const sizes = {
  sm: { size: 64, stroke: 6, number: 'text-xl' },
  lg: { size: 104, stroke: 9, number: 'text-4xl' },
}

/** Past months only know how many challenges were done, so each counts as one full group of three. */
function pastMonthGroups(done: number): TallyGroup[] {
  const groups = Array.from({ length: done }, () => ({ total: 3, filled: 3 }))
  while (groups.length < MONTHLY_GOAL) groups.push({ total: 3, filled: 0 })
  return groups
}

export function MonthRing({ done, groups, size = 'sm' }: { done: number; groups?: TallyGroup[]; size?: keyof typeof sizes }) {
  const dimensions = sizes[size]
  return (
    <TallyRing
      size={dimensions.size}
      stroke={dimensions.stroke}
      groups={groups ?? pastMonthGroups(done)}
      label={`${withCount(done, 'challenge')} completed`}
    >
      <span className={cn('font-display leading-none tabular-nums', dimensions.number)}>{done}</span>
      <span className="text-[11px] text-muted">done</span>
    </TallyRing>
  )
}

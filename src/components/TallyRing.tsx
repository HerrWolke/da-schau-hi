import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface TallyGroup {
  total: number
  filled: number
}

interface TallyRingProps {
  groups: TallyGroup[]
  size: number
  stroke: number
  label: string
  /** "reward" paints every filled segment gold, e.g. for Kindl shares. */
  tone?: 'progress' | 'reward'
  className?: string
  children?: ReactNode
}

/** Segmented ring like waiter tally strokes on a Bierdeckel: wide gaps between groups, gold when a group is full. */
export function TallyRing({ groups, size, stroke, label, tone = 'progress', className, children }: TallyRingProps) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const segmentCount = groups.reduce((sum, group) => sum + group.total, 0)
  const hasGroups = groups.length > 1
  const smallGap = Math.max(2.5, size * 0.022)
  const groupGap = Math.max(8, size * 0.1)
  const groupGapCount = hasGroups ? groups.length : 0
  const totalGap = (segmentCount - groupGapCount) * smallGap + groupGapCount * groupGap
  const segmentLength = Math.max(0.01, (circumference - totalGap) / segmentCount)

  const segments: { offset: number; color: string }[] = []
  let position = 0
  for (const group of groups) {
    const groupGold = tone === 'reward' || group.filled >= group.total
    for (let index = 0; index < group.total; index++) {
      const filled = index < group.filled
      segments.push({
        offset: position,
        color: filled ? (groupGold ? 'var(--reward)' : 'var(--progress)') : 'var(--track)',
      })
      const lastInGroup = index === group.total - 1
      position += segmentLength + (lastInGroup && hasGroups ? groupGap : smallGap)
    }
  }
  const startOffset = (hasGroups ? groupGap : smallGap) / 2

  return (
    <div role="img" aria-label={label} className={cn('relative shrink-0', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {segments.map((segment, index) => (
          <circle
            key={index}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={stroke}
            strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
            strokeDashoffset={-(segment.offset + startOffset)}
            className="transition-[stroke] duration-500"
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

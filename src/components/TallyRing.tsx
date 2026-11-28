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
  /** Content placed in the middle of the ring. */
  children?: ReactNode
  className?: string
  label: string
}

/**
 * Segmented radial progress, like the tally strokes a Bavarian waiter marks on
 * your Bierdeckel. One segment per visit; groups get a wider gap between them.
 * Filled segments use --progress (brand blue), and a fully filled group turns gold.
 */
export function TallyRing({ groups, size, stroke, children, className, label }: TallyRingProps) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const n = groups.reduce((sum, g) => sum + g.total, 0)
  // Tight gaps between visits, wide gaps between groups, like strokes on a beer mat.
  const smallGap = Math.max(2.5, size * 0.022)
  const bigGap = Math.max(8, size * 0.1)
  const multi = groups.length > 1
  const gapCount = multi ? groups.length : 0
  const totalGap = (n - gapCount) * smallGap + gapCount * bigGap
  const seg = Math.max(0.01, (c - totalGap) / n)

  const segments: { offset: number; color: string }[] = []
  let pos = 0
  groups.forEach((g) => {
    const done = g.filled >= g.total
    for (let i = 0; i < g.total; i++) {
      const color = i < g.filled ? (done ? 'var(--reward)' : 'var(--progress)') : 'var(--track)'
      segments.push({ offset: pos, color })
      const lastInGroup = i === g.total - 1
      pos += seg + (lastInGroup && multi ? bigGap : smallGap)
    }
  })

  return (
    <div
      role="img"
      aria-label={label}
      className={cn('relative shrink-0', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {segments.map((s, i) => (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth={stroke}
            strokeDasharray={`${seg} ${c - seg}`}
            // Shift by half a gap so the ring reads symmetric from 12 o'clock.
            strokeDashoffset={-(s.offset + (multi ? bigGap : smallGap) / 2)}
            className="transition-[stroke] duration-500"
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

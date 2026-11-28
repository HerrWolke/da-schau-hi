import type { ReactNode } from 'react'
import type { AchievementMetric } from '@/data'
import { KindlIcon } from '@/components/KindlIcon'

const shapes: Record<Exclude<AchievementMetric, 'kindlKingmaker'>, ReactNode> = {
  // Medal on a ribbon
  totalCompleted: (
    <>
      <path d="M6 2h4.2l3 6.2-2.6 1.6Z" />
      <path d="M18 2h-4.2l-1.4 2.9 1.9 3.9Z" />
      <path
        fillRule="evenodd"
        d="M12 9.5a6.25 6.25 0 1 0 0 12.5 6.25 6.25 0 0 0 0-12.5Zm0 2.6 1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.7 2.5-.3Z"
      />
    </>
  ),
  // Flame
  monthlyStreak: (
    <path
      fillRule="evenodd"
      d="M12.5 1.5c.6 3.4 5.5 6.4 5.5 12a6 6 0 0 1-12 0c0-2.6 1.3-4.6 2.6-5.9.2 1.6 1 2.8 2 3.4-.3-3.5.3-7 1.9-9.5Zm-.5 12.3c-1.4 1.3-2.2 2.6-2.2 4a2.2 2.2 0 0 0 4.4 0c0-1.4-.8-2.7-2.2-4Z"
    />
  ),
  // Trachtenhut with Gamsbart
  maxInOneMonth: (
    <>
      <path d="M17.4 9.5c-1.9-2.6-2-5.6-.2-7.5 2.2 1.4 3.4 4.4 2.2 7.5Z" />
      <path fillRule="evenodd" d="M4.5 16C4.8 9.6 7.6 6.5 12 6.5s7.2 3.1 7.5 9.5Zm1.3-3.6v1.6h12.4v-1.6Z" />
      <rect x="1.5" y="16.5" width="21" height="3" rx="1.5" />
    </>
  ),
}

export function BadgeGlyph({ metric, className }: { metric: AchievementMetric; className?: string }) {
  if (metric === 'kindlKingmaker') return <KindlIcon className={className} />
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {shapes[metric]}
    </svg>
  )
}

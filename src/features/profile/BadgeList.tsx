import { badges } from '@/data'
import { TallyRing } from '@/components/TallyRing'
import { cn } from '@/lib/utils'
import { BadgeGlyph } from './BadgeGlyph'
import { tierProgress, type LifetimeMetrics, type TierProgress } from './lifetime'

function progressCopy({ value, level, levels, goal, maxed }: TierProgress): string {
  if (maxed) return 'Top level reached'
  if (level === 0) return `${goal - value} more to unlock`
  return `Level ${level} of ${levels}. ${goal - value} more for level ${level + 1}.`
}

export function BadgeList({ metrics }: { metrics: LifetimeMetrics }) {
  return (
    <ul className="row-list">
      {badges.map((badge) => {
        const progress = tierProgress(badge, metrics[badge.metric])
        const unlocked = progress.level > 0
        return (
          <li key={badge.id} className="flex items-center gap-4 py-4">
            <TallyRing
              size={64}
              stroke={6}
              groups={[{ total: progress.goal, filled: Math.min(progress.value, progress.goal) }]}
              label={`${progress.value} of ${progress.goal}`}
            >
              <BadgeGlyph
                metric={badge.metric}
                className={cn('size-6', progress.maxed ? 'text-on-reward' : unlocked ? 'text-brand' : 'text-muted')}
              />
              <span className="mt-0.5 text-[11px] font-semibold tabular-nums">
                {progress.maxed ? progress.value : `${progress.value}/${progress.goal}`}
              </span>
            </TallyRing>
            <div className="min-w-0 flex-1">
              <p className={cn('leading-snug font-semibold', !unlocked && 'text-muted')}>{badge.title}</p>
              <p className="mt-0.5 text-sm text-muted">{badge.description}</p>
              <p className="mt-0.5 text-sm">{progressCopy(progress)}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

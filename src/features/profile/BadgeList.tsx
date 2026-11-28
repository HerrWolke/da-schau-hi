import { badges } from '@/data'
import { TallyRing } from '@/components/TallyRing'
import { cn } from '@/lib/utils'
import { BadgeGlyph } from './BadgeGlyph'
import { tierName, tierProgress, type LifetimeMetrics, type TierProgress } from './lifetime'

/** Waiter-style tally strokes for the steps between levels; long stretches fall back to plain text. */
const MAX_STROKES = 12

function MilestonePill({ progress, previousGoal }: { progress: TierProgress; previousGoal: number }) {
  const { value, level, levels, goal, maxed } = progress
  if (maxed) {
    return (
      <span className="inline-flex items-center rounded-pill bg-reward px-3 py-1 text-sm font-semibold text-on-reward">
        You’re a {tierName(levels, levels)}
      </span>
    )
  }

  const steps = goal - previousGoal
  const done = value - previousGoal
  return (
    <span className="inline-flex max-w-full items-center gap-2 rounded-pill bg-surface-muted px-3 py-1 text-sm">
      {steps <= MAX_STROKES && (
        <span className="flex shrink-0 gap-0.5" aria-hidden="true">
          {Array.from({ length: steps }, (_, index) => (
            <span key={index} className={cn('h-3.5 w-1 rounded-pill', index < done ? 'bg-brand' : 'bg-track')} />
          ))}
        </span>
      )}
      <span className="min-w-0">
        <span className="font-semibold">{goal - value} more</span> to become a{' '}
        <span className="font-semibold text-brand">{tierName(level + 1, levels)}</span>
      </span>
    </span>
  )
}

export function BadgeList({ metrics }: { metrics: LifetimeMetrics }) {
  return (
    <ul className="row-list">
      {badges.map((badge) => {
        const progress = tierProgress(badge, metrics[badge.metric])
        const unlocked = progress.level > 0
        const previousGoal = progress.maxed ? 0 : (badge.tiers[progress.level - 1] ?? 0)
        return (
          <li key={badge.id} className="flex items-center gap-4 py-4">
            <TallyRing
              size={64}
              stroke={6}
              groups={[{ total: progress.goal, filled: Math.min(progress.value, progress.goal) }]}
              label={`${badge.title}: level ${progress.level} of ${progress.levels}`}
            >
              <BadgeGlyph
                metric={badge.metric}
                className={cn('size-6', progress.maxed ? 'text-on-reward' : unlocked ? 'text-brand' : 'text-muted')}
              />
              <span className="mt-0.5 text-[11px] font-semibold tabular-nums">
                Lvl {progress.level}/{progress.levels}
              </span>
            </TallyRing>
            <div className="min-w-0 flex-1">
              <p className={cn('leading-snug font-semibold', !unlocked && 'text-muted')}>{badge.title}</p>
              <p className="mt-0.5 text-sm text-muted">{badge.description}</p>
              <div className="mt-2">
                <MilestonePill progress={progress} previousGoal={previousGoal} />
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

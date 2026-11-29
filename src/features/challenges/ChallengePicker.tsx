import { useState } from 'react'
import { Check } from 'lucide-react'
import { CURRENT_MONTH } from '@/data'
import { PictogramTile } from '@/components/Pictogram'
import { Button } from '@/components/ui/button'
import { pluralWord } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { ASSIGNED_SPOTS_PER_CHALLENGE, PICKS_PER_MONTH } from '@/state/model'
import { offeredChallenges } from '@/state/selectors'
import { WrappedEntry } from '@/features/wrapped/WrappedEntry'

export function ChallengePicker() {
  const { state, startMonth } = useApp()
  const options = offeredChallenges(state)
  const maxPicks = Math.min(PICKS_PER_MONTH, options.length)
  const [selected, setSelected] = useState<string[]>([])
  const full = selected.length >= maxPicks

  const toggle = (challengeKey: string) =>
    setSelected((current) => {
      if (current.includes(challengeKey)) return current.filter((id) => id !== challengeKey)
      return full ? current : [...current, challengeKey]
    })

  return (
    <section className="space-y-section">
      <WrappedEntry />
      <div>
        <h1 className="font-display text-[28px] leading-[1.1]">Pick up to {maxPicks} challenges</h1>
        <p className="mt-2 text-[15px] text-muted">
          Start small if you like. You can pick up more later. Each challenge comes with {ASSIGNED_SPOTS_PER_CHALLENGE}{' '}
          random spots: visit any 3 to complete it.
        </p>
      </div>

      <ul className="space-y-3">
        {options.map((challenge) => {
          const isSelected = selected.includes(challenge.key)
          const disabled = full && !isSelected
          return (
            <li key={challenge.key}>
              <button
                type="button"
                aria-pressed={isSelected}
                disabled={disabled}
                onClick={() => toggle(challenge.key)}
                className={cn(
                  'flex w-full items-start gap-4 rounded-card border bg-surface p-card text-left transition active:scale-[0.98]',
                  isSelected ? 'border-brand ring-1 ring-brand' : 'border-subtle',
                  disabled && 'opacity-45',
                )}
              >
                <PictogramTile category={challenge.category} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] leading-snug font-semibold">{challenge.title}</span>
                  <span className="mt-1 block text-sm text-muted">{challenge.subtitle}</span>
                  <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    {challenge.month === CURRENT_MONTH && (
                      <span className="rounded-pill bg-reward px-2 py-0.5 font-semibold text-on-reward">This month only</span>
                    )}
                    {challenge.month < CURRENT_MONTH && (
                      <span className="rounded-pill bg-surface-muted px-2 py-0.5 font-semibold text-brand">From the archive</span>
                    )}
                    <span>{challenge.spots.length} spots</span>
                    <span>Source: {challenge.dataSource}</span>
                  </span>
                </span>
                <span
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-pill border-2',
                    isSelected ? 'border-brand bg-brand text-on-brand' : 'border-subtle',
                  )}
                >
                  {isSelected && <Check className="size-3.5" strokeWidth={3.5} />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="sticky bottom-[calc(var(--spacing-tabbar)+env(safe-area-inset-bottom))] -mx-page bg-surface/90 px-page py-3 backdrop-blur">
        <Button size="cta" disabled={selected.length === 0} onClick={() => startMonth(selected)}>
          {selected.length === 0
            ? 'Pick at least 1'
            : `Start with ${selected.length} ${pluralWord(selected.length, 'challenge')}`}
        </Button>
      </div>
    </section>
  )
}

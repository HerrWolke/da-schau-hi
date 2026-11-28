import { useState } from 'react'
import { Check } from 'lucide-react'
import { availableChallenges } from '@/data'
import { Button } from '@/components/ui/button'
import { Pictogram } from '@/components/Pictogram'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { ASSIGNED_SPOTS_PER_CHALLENGE, PICKS_PER_MONTH } from '@/state/model'

/** Onboarding: pick 1 to 3 of the N challenges available this month. */
export function ChallengePicker() {
  const { startMonth } = useApp()
  const options = availableChallenges()
  const max = Math.min(PICKS_PER_MONTH, options.length)
  const [selected, setSelected] = useState<string[]>([])
  const full = selected.length >= max

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : full ? s : [...s, id]))

  return (
    <section className="space-y-section">
      <div>
        <h1 className="font-display text-[28px] leading-[1.1]">Pick up to {max} challenges</h1>
        <p className="mt-2 text-[15px] text-muted">
          Start small if you like. You can pick up more later. Each challenge comes with {ASSIGNED_SPOTS_PER_CHALLENGE} random spots: visit any 3 to complete it.
        </p>
      </div>

      <ul className="space-y-3">
        {options.map((c) => {
          const isSelected = selected.includes(c.id)
          const disabled = full && !isSelected
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                disabled={disabled}
                onClick={() => toggle(c.id)}
                className={cn(
                  'flex w-full items-start gap-4 rounded-card border bg-surface p-card text-left transition active:scale-[0.98]',
                  isSelected ? 'border-brand ring-1 ring-brand' : 'border-subtle',
                  disabled && 'opacity-45',
                )}
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-brand text-on-brand">
                  <Pictogram category={c.category} className="size-7" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-semibold leading-snug">{c.title}</span>
                  <span className="mt-1 block text-sm text-muted">{c.subtitle}</span>
                  <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    {c.month !== 'evergreen' && (
                      <span className="rounded-pill bg-reward px-2 py-0.5 font-semibold text-on-reward">
                        This month only
                      </span>
                    )}
                    <span>{c.spots.length} spots</span>
                    <span>Source: {c.dataSource}</span>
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

      {/* Sticky CTA, sits just above the bottom nav. */}
      <div className="sticky bottom-[calc(var(--spacing-tabbar)+env(safe-area-inset-bottom))] -mx-page bg-surface/90 px-page py-3 backdrop-blur">
        <Button
          className="h-12 w-full rounded-control text-base font-semibold"
          disabled={selected.length === 0}
          onClick={() => startMonth(selected)}
        >
          {selected.length === 0
            ? 'Pick at least 1'
            : `Start with ${selected.length} ${selected.length === 1 ? 'challenge' : 'challenges'}`}
        </Button>
      </div>
    </section>
  )
}

import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { Pictogram } from '@/components/Pictogram'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import type { Challenge } from '@/data'
import { monthLabel, withCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import {
  challengeMatches,
  filterCount,
  noFilters,
  timeframeOf,
  timeframes,
  toggled,
  type ExploreFilters,
  type Timeframe,
} from './filters'

interface FilterSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: ExploreFilters
  onFiltersChange: (filters: ExploreFilters) => void
  challenges: Challenge[]
  districts: string[]
  resultCount: number
}

export function FilterSheet({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
  challenges,
  districts,
  resultCount,
}: FilterSheetProps) {
  const listedChallenges = challenges.filter((challenge) =>
    challengeMatches(challenge, { ...filters, challengeIds: [] }),
  )

  function toggleTimeframe(timeframe: Timeframe) {
    const nextTimeframes = toggled(filters.timeframes, timeframe)
    const stillListed = (challengeId: string) =>
      challenges.some(
        (challenge) =>
          challenge.id === challengeId &&
          (nextTimeframes.length === 0 || nextTimeframes.includes(timeframeOf(challenge))),
      )
    onFiltersChange({ ...filters, timeframes: nextTimeframes, challengeIds: filters.challengeIds.filter(stillListed) })
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-content rounded-t-sheet">
        <DrawerHeader className="flex-row items-baseline justify-between px-page group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="font-display text-xl">Filter spots</DrawerTitle>
          {filterCount(filters) > 0 && (
            <button
              type="button"
              onClick={() => onFiltersChange(noFilters)}
              className="-my-2 py-2 text-sm font-semibold text-brand"
            >
              Clear all
            </button>
          )}
        </DrawerHeader>

        <div className="min-h-0 flex-1 space-y-section overflow-y-auto px-page pt-4 pb-6">
          <FilterGroup title="When">
            <div className="flex flex-wrap gap-2">
              {timeframes.map((timeframe) => (
                <TogglePill
                  key={timeframe.id}
                  pressed={filters.timeframes.includes(timeframe.id)}
                  onClick={() => toggleTimeframe(timeframe.id)}
                >
                  {timeframe.label}
                </TogglePill>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title="District">
            <div className="flex flex-wrap gap-2">
              {districts.map((district) => (
                <TogglePill
                  key={district}
                  pressed={filters.districts.includes(district)}
                  onClick={() => onFiltersChange({ ...filters, districts: toggled(filters.districts, district) })}
                >
                  {district}
                </TogglePill>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title="Challenge">
            <ul className="row-list">
              {listedChallenges.map((challenge) => (
                <li key={challenge.id}>
                  <ChallengeOption
                    challenge={challenge}
                    checked={filters.challengeIds.includes(challenge.id)}
                    onToggle={() =>
                      onFiltersChange({ ...filters, challengeIds: toggled(filters.challengeIds, challenge.id) })
                    }
                  />
                </li>
              ))}
            </ul>
          </FilterGroup>
        </div>

        <div className="border-t border-subtle px-page pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <Button size="cta" onClick={() => onOpenChange(false)}>
            Show {withCount(resultCount, 'spot')}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2.5 font-display text-base">{title}</h3>
      {children}
    </section>
  )
}

export function TogglePill({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'rounded-pill border px-3.5 py-2 text-sm font-semibold transition-colors',
        pressed ? 'border-brand bg-brand text-on-brand' : 'border-subtle bg-surface text-foreground',
      )}
    >
      {children}
    </button>
  )
}

function ChallengeOption({ challenge, checked, onToggle }: { challenge: Challenge; checked: boolean; onToggle: () => void }) {
  const when = challenge.month === 'evergreen' ? 'Every month' : monthLabel(challenge.month)
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className="tap-row flex items-center gap-3 py-3"
    >
      <Pictogram category={challenge.category} className="size-6 shrink-0 text-brand" />
      <span className="min-w-0 flex-1">
        <span className="block truncate leading-snug font-semibold">{challenge.title}</span>
        <span className="block text-sm text-muted">{when}</span>
      </span>
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-control border-2',
          checked ? 'border-brand bg-brand text-on-brand' : 'border-subtle',
        )}
      >
        {checked && <Check className="size-4" strokeWidth={3} />}
      </span>
    </button>
  )
}

import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { withCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import { filterCount, noFilters, seasons, toggled, type ExploreFilters } from './filters'

interface FilterSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: ExploreFilters
  onFiltersChange: (filters: ExploreFilters) => void
  districts: string[]
  vibes: string[]
  /** Earliest and latest month a dated challenge ran in. */
  monthBounds: { min: string; max: string }
  resultCount: number
}

export function FilterSheet({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
  districts,
  vibes,
  monthBounds,
  resultCount,
}: FilterSheetProps) {
  const hasRange = filters.fromMonth !== '' || filters.toMonth !== ''

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-content rounded-t-sheet">
        <DrawerHeader className="flex-row items-baseline justify-between px-page group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="font-display text-xl">Filter spots</DrawerTitle>
          {filterCount(filters) > 0 && (
            <button
              type="button"
              onClick={() => onFiltersChange({ ...noFilters, premiseKey: filters.premiseKey })}
              className="-my-2 py-2 text-sm font-semibold text-brand"
            >
              Clear all
            </button>
          )}
        </DrawerHeader>

        <div className="min-h-0 flex-1 space-y-section overflow-y-auto px-page pt-4 pb-6">
          <FilterGroup title="Vibe">
            <PillRow
              options={vibes.map((vibe) => ({ id: vibe, label: vibe }))}
              selected={filters.vibes}
              onToggle={(vibe) => onFiltersChange({ ...filters, vibes: toggled(filters.vibes, vibe) })}
            />
          </FilterGroup>

          <FilterGroup title="Season">
            <PillRow
              options={seasons}
              selected={filters.seasons}
              onToggle={(season) => onFiltersChange({ ...filters, seasons: toggled(filters.seasons, season) })}
            />
          </FilterGroup>

          <FilterGroup
            title="Month range"
            action={
              hasRange && (
                <button
                  type="button"
                  onClick={() => onFiltersChange({ ...filters, fromMonth: '', toMonth: '' })}
                  className="-my-2 py-2 text-sm font-semibold text-brand"
                >
                  Reset
                </button>
              )
            }
          >
            <div className="flex gap-3">
              <MonthField
                label="From"
                value={filters.fromMonth}
                min={monthBounds.min}
                max={filters.toMonth || monthBounds.max}
                onChange={(fromMonth) => onFiltersChange({ ...filters, fromMonth })}
              />
              <MonthField
                label="To"
                value={filters.toMonth}
                min={filters.fromMonth || monthBounds.min}
                max={monthBounds.max}
                onChange={(toMonth) => onFiltersChange({ ...filters, toMonth })}
              />
            </div>
            <p className="mt-2 text-sm text-muted">Year-round challenges are always included.</p>
          </FilterGroup>

          <FilterGroup title="District">
            <PillRow
              options={districts.map((district) => ({ id: district, label: district }))}
              selected={filters.districts}
              onToggle={(district) => onFiltersChange({ ...filters, districts: toggled(filters.districts, district) })}
            />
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

function FilterGroup({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-2.5 flex items-baseline justify-between">
        <h3 className="font-display text-base">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

function PillRow<Id extends string>({
  options,
  selected,
  onToggle,
}: {
  options: { id: Id; label: string }[]
  selected: Id[]
  onToggle: (id: Id) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const pressed = selected.includes(option.id)
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={pressed}
            onClick={() => onToggle(option.id)}
            className={cn(
              'rounded-pill border px-3.5 py-2 text-sm font-semibold transition-colors',
              pressed ? 'border-brand bg-brand text-on-brand' : 'border-subtle bg-surface text-foreground',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

function MonthField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: string
  min: string
  max: string
  onChange: (month: string) => void
}) {
  return (
    <label className="min-w-0 flex-1">
      <span className="mb-1 block text-sm text-muted">{label}</span>
      <input
        type="month"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-control border border-subtle bg-surface px-3 text-base text-foreground"
      />
    </label>
  )
}

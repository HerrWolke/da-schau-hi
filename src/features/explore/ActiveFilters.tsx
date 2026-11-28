import { X } from 'lucide-react'
import { getChallenge } from '@/data'
import { filterCount, noFilters, timeframes, type ExploreFilters } from './filters'

export function ActiveFilters({
  filters,
  onFiltersChange,
}: {
  filters: ExploreFilters
  onFiltersChange: (filters: ExploreFilters) => void
}) {
  if (filterCount(filters) === 0) return null

  const pills = [
    ...filters.timeframes.map((id) => ({
      key: `when:${id}`,
      label: timeframes.find((timeframe) => timeframe.id === id)?.label ?? id,
      remove: () => onFiltersChange({ ...filters, timeframes: filters.timeframes.filter((item) => item !== id) }),
    })),
    ...filters.districts.map((district) => ({
      key: `district:${district}`,
      label: district,
      remove: () => onFiltersChange({ ...filters, districts: filters.districts.filter((item) => item !== district) }),
    })),
    ...filters.challengeIds.map((id) => ({
      key: `challenge:${id}`,
      label: getChallenge(id)?.title ?? id,
      remove: () => onFiltersChange({ ...filters, challengeIds: filters.challengeIds.filter((item) => item !== id) }),
    })),
  ]

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {pills.map((pill) => (
        <button
          key={pill.key}
          type="button"
          onClick={pill.remove}
          aria-label={`Remove filter ${pill.label}`}
          className="flex items-center gap-1 rounded-pill bg-brand py-1.5 pr-2 pl-3 text-sm font-semibold text-on-brand"
        >
          {pill.label}
          <X className="size-4 text-on-brand-muted" />
        </button>
      ))}
      <button type="button" onClick={() => onFiltersChange(noFilters)} className="px-1 py-1.5 text-sm font-semibold text-brand">
        Clear all
      </button>
    </div>
  )
}

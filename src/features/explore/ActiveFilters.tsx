import { X } from 'lucide-react'
import { getChallenge } from '@/data'
import { monthLabel } from '@/lib/format'
import { noFilters, seasons, type ExploreFilters } from './filters'

function rangeLabel({ fromMonth, toMonth }: ExploreFilters): string {
  if (fromMonth && toMonth) return `${monthLabel(fromMonth)} to ${monthLabel(toMonth)}`
  return fromMonth ? `From ${monthLabel(fromMonth)}` : `Until ${monthLabel(toMonth)}`
}

export function ActiveFilters({
  filters,
  onFiltersChange,
}: {
  filters: ExploreFilters
  onFiltersChange: (filters: ExploreFilters) => void
}) {
  const without = <Key extends 'seasons' | 'districts' | 'vibes'>(key: Key, value: string) => () =>
    onFiltersChange({ ...filters, [key]: (filters[key] as string[]).filter((item) => item !== value) })

  const premise = filters.premiseKey ? getChallenge(filters.premiseKey) : undefined
  const pills = [
    ...(premise
      ? [{ key: 'premise', label: premise.title, remove: () => onFiltersChange({ ...filters, premiseKey: null }) }]
      : []),
    ...filters.vibes.map((vibe) => ({ key: `vibe:${vibe}`, label: vibe, remove: without('vibes', vibe) })),
    ...filters.seasons.map((id) => ({
      key: `season:${id}`,
      label: seasons.find((season) => season.id === id)?.label ?? id,
      remove: without('seasons', id),
    })),
    ...(filters.fromMonth || filters.toMonth
      ? [{ key: 'range', label: rangeLabel(filters), remove: () => onFiltersChange({ ...filters, fromMonth: '', toMonth: '' }) }]
      : []),
    ...filters.districts.map((district) => ({
      key: `district:${district}`,
      label: district,
      remove: without('districts', district),
    })),
  ]
  if (pills.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {pills.map((pill) => (
        <button
          key={pill.key}
          type="button"
          onClick={pill.remove}
          aria-label={`Remove filter ${pill.label}`}
          className="flex max-w-full items-center gap-1 rounded-pill bg-brand py-1.5 pr-2 pl-3 text-sm font-semibold text-on-brand"
        >
          <span className="truncate">{pill.label}</span>
          <X className="size-4 shrink-0 text-on-brand-muted" />
        </button>
      ))}
      {pills.length > 1 && (
        <button type="button" onClick={() => onFiltersChange(noFilters)} className="px-1 py-1.5 text-sm font-semibold text-brand">
          Clear all
        </button>
      )}
    </div>
  )
}

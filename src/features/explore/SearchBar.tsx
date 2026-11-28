import { Search, SlidersHorizontal, X } from 'lucide-react'

interface SearchBarProps {
  query: string
  onQueryChange: (query: string) => void
  activeFilters: number
  onOpenFilters: () => void
}

export function SearchBar({ query, onQueryChange, activeFilters, onOpenFilters }: SearchBarProps) {
  return (
    <div className="flex gap-2">
      <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-control bg-surface-muted pl-3 focus-within:ring-2 focus-within:ring-brand">
        <Search className="size-5 shrink-0 text-muted" />
        <input
          type="search"
          enterKeyHint="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
          placeholder="Vibe, challenge, district or spot"
          aria-label="Search by vibe, challenge, district or spot"
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Clear search"
            className="flex size-11 shrink-0 items-center justify-center text-muted"
          >
            <X className="size-5" />
          </button>
        )}
      </label>
      <button
        type="button"
        onClick={onOpenFilters}
        aria-label={activeFilters > 0 ? `Filters, ${activeFilters} active` : 'Filters'}
        className="relative flex size-12 shrink-0 items-center justify-center rounded-control bg-surface-muted text-brand"
      >
        <SlidersHorizontal className="size-5" />
        {activeFilters > 0 && (
          <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-pill bg-reward text-xs font-bold text-on-reward tabular-nums">
            {activeFilters}
          </span>
        )}
      </button>
    </div>
  )
}

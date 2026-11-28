import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { CURRENT_MONTH, seedHistory, type PastMonth } from '@/data'
import { monthName, pluralWord, withCount } from '@/lib/format'
import { useApp } from '@/state/context'
import { activeChallenges, goalRingGroups } from '@/state/selectors'
import { MonthRing } from './MonthRing'
import { MonthSheet } from './MonthSheet'

function visitsCopy(visits: number, newPlaces: number): string {
  const places = newPlaces > 0 ? `, ${newPlaces} new ${pluralWord(newPlaces, 'place')}` : ''
  return `${withCount(visits, 'visit')}${places}`
}

export function MonthRecaps() {
  const { state, openWrapped } = useApp()
  const [selected, setSelected] = useState<PastMonth | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const active = activeChallenges(state)
  const doneThisMonth = active.filter((entry) => entry.completed).length
  const pastMonths = [...seedHistory].sort((newer, older) => older.month.localeCompare(newer.month))

  return (
    <>
      <ul className="row-list">
        <li>
          <button type="button" onClick={openWrapped} className="tap-row flex items-center gap-4 py-4">
            <MonthRing done={doneThisMonth} groups={goalRingGroups(active)} />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg leading-tight">{monthName(CURRENT_MONTH)}</span>
              <span className="mt-0.5 block text-sm">
                {state.wrapped ? 'Your recap and Kindl votes' : 'Still running. Open your Wrapped any time.'}
              </span>
              <span className="mt-0.5 block text-sm text-muted">
                {visitsCopy(state.visits.length, state.discoveries.filter((discovery) => discovery.kept).length)}
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-muted" />
          </button>
        </li>
        {pastMonths.map((past) => (
          <li key={past.month}>
            <button
              type="button"
              onClick={() => {
                setSelected(past)
                setSheetOpen(true)
              }}
              className="tap-row flex items-center gap-4 py-4"
            >
              <MonthRing done={past.completed.length} />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg leading-tight">{monthName(past.month)}</span>
                <span className="mt-0.5 block text-sm">{past.highlight}</span>
                <span className="mt-0.5 block text-sm text-muted">{visitsCopy(past.totalVisits, past.placesDiscovered)}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted" />
            </button>
          </li>
        ))}
      </ul>
      <MonthSheet month={selected} open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  )
}

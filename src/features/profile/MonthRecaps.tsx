import { ChevronRight } from 'lucide-react'
import { CURRENT_MONTH, seedHistory } from '@/data'
import { TallyRing, type TallyGroup } from '@/components/TallyRing'
import { monthName, pluralWord, withCount } from '@/lib/format'
import { useApp } from '@/state/context'
import { MONTHLY_GOAL } from '@/state/model'
import { activeChallenges, goalRingGroups } from '@/state/selectors'

function pastMonthGroups(completedCount: number): TallyGroup[] {
  const groups = Array.from({ length: completedCount }, () => ({ total: 3, filled: 3 }))
  while (groups.length < MONTHLY_GOAL) groups.push({ total: 3, filled: 0 })
  return groups
}

function visitsCopy(visits: number, newPlaces: number): string {
  const places = newPlaces > 0 ? `, ${newPlaces} new ${pluralWord(newPlaces, 'place')}` : ''
  return `${withCount(visits, 'visit')}${places}`
}

function MonthRing({ groups, done }: { groups: TallyGroup[]; done: number }) {
  return (
    <TallyRing size={64} stroke={6} groups={groups} label={`${withCount(done, 'challenge')} completed`}>
      <span className="font-display text-xl leading-none tabular-nums">{done}</span>
      <span className="text-[11px] text-muted">done</span>
    </TallyRing>
  )
}

export function MonthRecaps() {
  const { state, openWrapped } = useApp()
  const active = activeChallenges(state)
  const doneThisMonth = active.filter((entry) => entry.completed).length
  const pastMonths = [...seedHistory].sort((newer, older) => older.month.localeCompare(newer.month))

  return (
    <ul className="row-list">
      <li>
        <button type="button" onClick={openWrapped} className="tap-row flex items-center gap-4 py-4">
          <MonthRing groups={goalRingGroups(active)} done={doneThisMonth} />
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
        <li key={past.month} className="flex items-center gap-4 py-4">
          <MonthRing groups={pastMonthGroups(past.completed.length)} done={past.completed.length} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg leading-tight">{monthName(past.month)}</p>
            <p className="mt-0.5 text-sm">{past.highlight}</p>
            <p className="mt-0.5 text-sm text-muted">{visitsCopy(past.totalVisits, past.placesDiscovered)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

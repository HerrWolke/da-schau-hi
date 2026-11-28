import { useApp } from '@/state/context'
import { activeChallenges } from '@/state/selectors'

export function useMonthStats() {
  const { state } = useApp()
  const active = activeChallenges(state)
  const completed = active
    .filter((entry) => entry.completed)
    .sort((first, second) => (first.completedAt ?? 0) - (second.completedAt ?? 0))
  return {
    active,
    completed,
    visits: state.visits.length,
    keptPlaces: state.discoveries.filter((discovery) => discovery.kept).length,
    kindlsGiven: state.wrapped?.kindls.length ?? 0,
  }
}

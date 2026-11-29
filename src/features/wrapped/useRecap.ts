import { useApp } from '@/state/context'
import { recapOf, recapResult } from '@/state/recap'

export function useRecap() {
  const { state } = useApp()
  const recap = recapOf(state)
  const completed = recap.challenges
    .filter((entry) => entry.completed)
    .sort((first, second) => (first.completedAt ?? 0) - (second.completedAt ?? 0))
  return {
    ...recap,
    completed,
    keptPlaces: recap.places.filter((place) => place.kept).length,
    result: recapResult(state),
    kindlsGiven: recapResult(state)?.kindls.length ?? 0,
  }
}

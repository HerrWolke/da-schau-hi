import { challenges, getSpot } from '@/data'
import type { AppState } from './model'

type WithId<Entry> = Omit<Entry, 'challengeKey'> & { challengeId: string }

/** Version 1 stored plain challenge ids; version 2 stores "id:month" keys. */
interface StateV1 extends Omit<AppState, 'version' | 'picks' | 'visits' | 'wrapped' | 'communitySubmissions' | 'activatedChallengeKeys'> {
  version: 1
  picks: WithId<AppState['picks'][number]>[]
  visits: WithId<AppState['visits'][number]>[]
  wrapped: (Omit<NonNullable<AppState['wrapped']>, 'kindls'> & { kindls: WithId<NonNullable<AppState['wrapped']>['kindls'][number]>[] }) | null
  communitySubmissions: WithId<AppState['communitySubmissions'][number]>[]
  activatedChallengeIds: string[]
}

export function isVersion1(stored: unknown): stored is StateV1 {
  return typeof stored === 'object' && stored !== null && (stored as { version?: number }).version === 1
}

/** Maps old ids onto the run in the saved month, else the latest run; drops entries whose challenge or spot is gone. */
export function migrateFromVersion1(old: StateV1): AppState {
  const keyFor = (challengeId: string) => {
    const runs = challenges.filter((challenge) => challenge.id === challengeId)
    const run = runs.find((challenge) => challenge.month === old.month) ?? runs.sort((first, second) => second.month.localeCompare(first.month))[0]
    return run?.key
  }
  const withKey = <Entry extends { challengeId: string; spotId?: string }>(entries: Entry[]) =>
    entries.flatMap(({ challengeId, ...rest }) => {
      const challengeKey = keyFor(challengeId)
      if (!challengeKey || (rest.spotId !== undefined && !getSpot(challengeKey, rest.spotId))) return []
      return [{ ...rest, challengeKey }]
    })

  const { activatedChallengeIds, picks, visits, wrapped, communitySubmissions, ...unchanged } = old
  return {
    ...unchanged,
    version: 2,
    picks: withKey(picks).map((pick) => ({
      ...pick,
      assignedSpotIds: pick.assignedSpotIds.filter((spotId) => getSpot(pick.challengeKey, spotId)),
    })),
    visits: withKey(visits),
    wrapped: wrapped && { ...wrapped, kindls: withKey(wrapped.kindls) },
    communitySubmissions: withKey(communitySubmissions),
    activatedChallengeKeys: activatedChallengeIds.flatMap((challengeId) => keyFor(challengeId) ?? []),
  }
}

import { useState, type Dispatch, type SetStateAction } from 'react'
import { Check, MapPin, Share2 } from 'lucide-react'
import { bonusSpots, CURRENT_MONTH, monthLabel, monthName } from '@/data'
import { DialogTitle } from '@/components/ui/dialog'
import { KindlIcon } from '@/components/KindlIcon'
import { Pictogram } from '@/components/Pictogram'
import { TallyRing } from '@/components/TallyRing'
import { APP_NAME, APP_TAGLINE, Wordmark } from '@/components/Wordmark'
import { shareText } from '@/lib/share'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { activeChallenges, goalRingGroups, kindlTokens, MONTHLY_GOAL } from '@/state/model'

const month = monthName(CURRENT_MONTH)
const shortDate = (at: number) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

/** challengeId → spot IDs that get a Kindl. */
export type KindlPicks = Record<string, string[]>

function Heading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div>
      <DialogTitle className="font-display text-[28px] leading-[1.1]">{title}</DialogTitle>
      {sub && <p className="mt-2 text-[15px] text-muted">{sub}</p>}
    </div>
  )
}

function useMonthStats() {
  const { state } = useApp()
  const active = activeChallenges(state)
  const completed = active.filter((a) => a.completed).sort((a, b) => (a.completedAt ?? 0) - (b.completedAt ?? 0))
  const keptPlaces = state.discoveries.filter((d) => d.kept).length
  const photos = state.visits.filter((v) => v.photo).sort((a, b) => a.at - b.at)
  const kindlsGiven = state.wrapped?.kindls.length ?? 0
  return { state, active, completed, visits: state.visits.length, keptPlaces, photos, kindlsGiven }
}

// ── 1. Recap ─────────────────────────────────────────────────────────────────

export function RecapSlide() {
  const { active, completed, visits, photos } = useMonthStats()
  const done = completed.length
  const inProgress = active.filter((a) => !a.completed && a.visitedSpotIds.size > 0)

  return (
    <div className="space-y-section">
      <Heading title={`Your ${month} in Minga`} />

      <div className="flex flex-col items-center">
        <TallyRing size={208} stroke={14} groups={goalRingGroups(active)} label={`${visits} visits, ${done} challenges complete`}>
          <span className="font-display text-6xl leading-none tabular-nums">{visits}</span>
          <span className="mt-1 text-sm text-muted">{visits === 1 ? 'visit' : 'visits'}</span>
        </TallyRing>
        <p className="mt-4 font-display text-xl">
          {done >= MONTHLY_GOAL ? 'Monthly goal reached' : `${done} of ${MONTHLY_GOAL} challenges done`}
          {done > MONTHLY_GOAL && `, +${done - MONTHLY_GOAL} bonus`}
        </p>
      </div>

      {(completed.length > 0 || inProgress.length > 0) && (
        <ul className="divide-y divide-subtle border-y border-subtle">
          {completed.map(({ challenge, completedAt }) => (
            <li key={challenge.id} className="flex items-center gap-3 py-3">
              <Pictogram category={challenge.category} className="size-6 shrink-0 text-reward" />
              <span className="min-w-0 flex-1 font-semibold">{challenge.title}</span>
              {completedAt && <span className="text-sm text-muted">{shortDate(completedAt)}</span>}
            </li>
          ))}
          {inProgress.map(({ challenge, visitedSpotIds }) => (
            <li key={challenge.id} className="flex items-center gap-3 py-3 text-muted">
              <Pictogram category={challenge.category} className="size-6 shrink-0" />
              <span className="min-w-0 flex-1">{challenge.title}</span>
              <span className="text-sm">
                {visitedSpotIds.size}/{challenge.targetVisits}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div>
        <h3 className="font-display text-lg">Your photos</h3>
        {photos.length > 0 ? (
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {photos.slice(0, 9).map((v) => (
              <img key={v.challengeId + v.spotId} src={v.photo} alt="" className="aspect-square w-full rounded-control object-cover" />
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm text-muted">No photos this month. Snap one at your next check-in.</p>
        )}
      </div>
    </div>
  )
}

// ── 2. New places ────────────────────────────────────────────────────────────

export function PlacesSlide() {
  const { state, toggleDiscoveryKept } = useApp()
  const places = state.discoveries.flatMap((d) => {
    const spot = bonusSpots.find((b) => b.id === d.bonusSpotId)
    return spot ? [{ ...d, spot }] : []
  })

  return (
    <div className="space-y-section">
      <Heading
        title="New places you found"
        sub="Spots outside your challenges that you passed by. Keep the ones that belong in your recap."
      />
      {places.length === 0 ? (
        <p className="text-muted">No new places this month. Next month, take the long way home.</p>
      ) : (
        <ul className="divide-y divide-subtle border-y border-subtle">
          {places.map(({ bonusSpotId, kept, at, spot }) => (
            <li key={bonusSpotId} className="flex items-center gap-3 py-3">
              <MapPin className={cn('size-5 shrink-0', kept ? 'text-reward' : 'text-muted')} />
              <div className={cn('min-w-0 flex-1', !kept && 'text-muted line-through')}>
                <p className="font-semibold leading-snug">{spot.name}</p>
                <p className="text-sm text-muted no-underline">
                  {spot.district}, {shortDate(at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleDiscoveryKept(bonusSpotId)}
                aria-pressed={kept}
                className={cn(
                  'shrink-0 rounded-pill px-3.5 py-1.5 text-sm font-semibold transition-colors',
                  kept ? 'bg-reward text-on-reward' : 'border border-subtle text-muted',
                )}
              >
                {kept ? 'Keep' : 'Removed'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ── 3. Münchner Kindl vote ───────────────────────────────────────────────────

export function KindlSlide({ picks, onChange }: { picks: KindlPicks; onChange: Dispatch<SetStateAction<KindlPicks>> }) {
  const { state } = useApp()
  const candidates = activeChallenges(state).filter((a) => a.visitedSpotIds.size > 0)
  const sent = state.wrapped

  if (candidates.length === 0) {
    return (
      <div className="space-y-section">
        <Heading title="Hand out your Kindl" />
        <p className="text-muted">Visit a challenge spot first. Your Kindl votes unlock with your first visit.</p>
      </div>
    )
  }

  if (sent) {
    return (
      <div className="space-y-section">
        <Heading title="Kindl sent" sub="Your votes now count in the community ranking. Anonymous: no name, no location." />
        <ul className="divide-y divide-subtle border-y border-subtle">
          {sent.kindls.map(({ challengeId, spotId }) => {
            const c = candidates.find((a) => a.challenge.id === challengeId)?.challenge
            const spot = c?.spots.find((s) => s.id === spotId)
            return (
              <li key={challengeId + spotId} className="flex items-center gap-3 py-3">
                <KindlIcon className="size-6 shrink-0 text-reward" />
                <div className="min-w-0">
                  <p className="font-semibold leading-snug">{spot?.name ?? spotId}</p>
                  <p className="text-sm text-muted">{c?.title}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  // Functional update, so quick successive taps never overwrite each other.
  const toggle = (challengeId: string, spotId: string, tokens: number) =>
    onChange((prev) => {
      const current = prev[challengeId] ?? []
      const nextIds = current.includes(spotId)
        ? current.filter((id) => id !== spotId)
        : current.length < tokens
          ? [...current, spotId]
          : tokens === 1
            ? [spotId] // single token: tapping another spot moves it
            : current
      return { ...prev, [challengeId]: nextIds }
    })

  return (
    <div className="space-y-section">
      <Heading
        title="Hand out your Kindl"
        sub="The Münchner Kindl is Munich's own symbol. You get one per 3 spots visited: give them to the places that made your month. Votes are anonymous."
      />
      {candidates.map(({ challenge, visitedSpotIds }) => {
        const tokens = kindlTokens(visitedSpotIds.size)
        const chosen = picks[challenge.id] ?? []
        const spots = challenge.spots.filter((s) => visitedSpotIds.has(s.id))
        return (
          <div key={challenge.id}>
            <div className="flex items-center gap-2">
              <Pictogram category={challenge.category} className="size-5 shrink-0 text-reward" />
              <h3 className="min-w-0 flex-1 font-semibold">{challenge.title}</h3>
              <span className="flex items-center gap-0.5" aria-label={`${tokens - chosen.length} of ${tokens} Kindl left`}>
                {Array.from({ length: tokens }, (_, n) => (
                  <KindlIcon key={n} outline={n < chosen.length} className="size-5 text-reward" />
                ))}
              </span>
            </div>
            <ul className="mt-2 divide-y divide-subtle border-y border-subtle">
              {spots.map((spot) => {
                const on = chosen.includes(spot.id)
                const full = !on && chosen.length >= tokens && tokens > 1
                return (
                  <li key={spot.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      disabled={full}
                      onClick={() => toggle(challenge.id, spot.id, tokens)}
                      className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-control px-2 py-3 text-left transition-colors active:bg-surface-muted disabled:opacity-45"
                    >
                      <span
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-pill transition-colors',
                          on ? 'bg-reward text-on-reward' : 'border border-subtle text-muted',
                        )}
                      >
                        <KindlIcon className="size-5" />
                      </span>
                      <span className={cn('min-w-0 flex-1 leading-snug', on && 'font-semibold')}>{spot.name}</span>
                      {on && <Check className="size-5 shrink-0 text-reward" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

// ── 4. Share card ────────────────────────────────────────────────────────────

export function ShareSlide() {
  const { active, completed, visits, keptPlaces, photos, kindlsGiven } = useMonthStats()
  const [feedback, setFeedback] = useState<string | null>(null)
  const done = completed.length
  const stats: [number, string][] = [
    [visits, visits === 1 ? 'visit' : 'visits'],
    [done, done === 1 ? 'challenge done' : 'challenges done'],
    [keptPlaces, keptPlaces === 1 ? 'new place' : 'new places'],
    [kindlsGiven, 'Kindl given'],
  ]

  const share = async () => {
    const text =
      `My ${month} in Munich with ${APP_NAME}: ${visits} ${visits === 1 ? 'visit' : 'visits'}, ` +
      `${done} ${done === 1 ? 'challenge' : 'challenges'} done, ${keptPlaces} new ${keptPlaces === 1 ? 'place' : 'places'} ` +
      `and ${kindlsGiven} Münchner Kindl handed out. ${APP_TAGLINE}.`
    const result = await shareText(`My ${month} on ${APP_NAME}`, text)
    setFeedback(result === 'copied' ? 'Copied to clipboard' : null)
  }

  return (
    <div className="space-y-section">
      <DialogTitle className="sr-only">Share your {month}</DialogTitle>

      {/* The shareable card: vertical, story-shaped. */}
      <div className="mx-auto flex aspect-[9/16] max-h-[62dvh] flex-col rounded-sheet bg-brand bg-rauten p-6 text-on-brand shadow-popover">
        <div className="flex items-start justify-between">
          <div className="leading-none">
            <Wordmark className="text-2xl leading-none" />
            <p className="mt-1 text-xs text-on-brand-muted">{APP_TAGLINE}</p>
          </div>
          <span className="rounded-pill bg-reward px-2.5 py-1 text-xs font-semibold text-on-reward">
            {monthLabel(CURRENT_MONTH)}
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <TallyRing size={150} stroke={11} groups={goalRingGroups(active)} label={`${done} challenges done`}>
            <span className="font-display text-5xl leading-none tabular-nums">{done}</span>
            <span className="mt-1 text-xs text-on-brand-muted">{done === 1 ? 'challenge' : 'challenges'}</span>
          </TallyRing>
        </div>

        {photos.length > 0 && (
          <div className="mb-4 grid grid-cols-3 gap-1">
            {photos.slice(0, 3).map((v) => (
              <img key={v.challengeId + v.spotId} src={v.photo} alt="" className="aspect-square w-full rounded-control object-cover" />
            ))}
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          {stats.map(([n, label]) => (
            <div key={label}>
              <dt className="sr-only">{label}</dt>
              <dd className="font-display text-3xl leading-none tabular-nums">{n}</dd>
              <dd className="mt-0.5 text-xs text-on-brand-muted">{label}</dd>
            </div>
          ))}
        </dl>
      </div>

      <button
        type="button"
        onClick={share}
        className="mx-auto flex items-center gap-2 rounded-pill border border-subtle px-5 py-2.5 font-semibold"
      >
        <Share2 className="size-4" />
        Share my {month}
      </button>
      {feedback && <p className="text-center text-sm text-muted">{feedback}</p>}
    </div>
  )
}

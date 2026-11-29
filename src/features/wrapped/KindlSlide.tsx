import type { Dispatch, SetStateAction } from 'react'
import { Check } from 'lucide-react'
import { getSpot, type Challenge, type Spot } from '@/data'
import { Crest } from '@/components/Crest'
import { KindlIcon } from '@/components/KindlIcon'
import { Pictogram } from '@/components/Pictogram'
import { TallyRing } from '@/components/TallyRing'
import { Button } from '@/components/ui/button'
import { formatDay, withCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { recapResult } from '@/state/recap'
import { kindlTokens } from '@/state/selectors'
import { StepStrip, type Step } from './StepStrip'
import { SlideHeading } from './SlideHeading'
import { useRecap } from './useRecap'
import type { VisitPhoto } from './useVisitPhotos'

/** challengeKey → spot IDs that get a Kindl */
export type KindlPicks = Record<string, string[]>

const kindlSteps: Step[] = [
  {
    visual: (
      <TallyRing size={44} stroke={5} groups={[{ total: 3, filled: 3 }]} label="">
        <span className="font-display text-sm leading-none">3</span>
      </TallyRing>
    ),
    caption: 'Visit 3 spots of a challenge',
  },
  {
    visual: (
      <span className="flex size-11 items-center justify-center rounded-pill bg-reward text-on-reward">
        <KindlIcon className="size-6" />
      </span>
    ),
    caption: 'Earn 1 Kindl',
  },
  {
    visual: (
      <Crest className="w-10">
        <span className="font-display text-sm leading-none">#1</span>
      </Crest>
    ),
    caption: 'Give it to your favourite spot',
  },
]

interface KindlSlideProps {
  picks: KindlPicks
  onChange: Dispatch<SetStateAction<KindlPicks>>
  photos: VisitPhoto[]
  onOpenPhotos: (photos: VisitPhoto[]) => void
}

export function KindlSlide({ picks, onChange, photos, onOpenPhotos }: KindlSlideProps) {
  const { state, redoWrapped } = useApp()
  const { challenges, visits } = useRecap()
  const candidates = challenges.filter((entry) => entry.visitedSpotIds.size > 0)
  const photosOf = (challengeKey: string, spotId: string) =>
    photos.filter((photo) => photo.challengeKey === challengeKey && photo.spotId === spotId)
  const visitedOn = (challengeKey: string, spotId: string) =>
    visits.find((visit) => visit.challengeKey === challengeKey && visit.spotId === spotId)?.at

  if (candidates.length === 0) {
    return (
      <div className="space-y-section">
        <SlideHeading title="Hand out your Kindl" />
        <p className="text-muted">Visit a challenge spot first. Your Kindl votes unlock with your first visit.</p>
      </div>
    )
  }

  const result = recapResult(state)
  if (result) {
    const changeVotes = () => {
      onChange(
        result.kindls.reduce<KindlPicks>(
          (grouped, { challengeKey, spotId }) => ({ ...grouped, [challengeKey]: [...(grouped[challengeKey] ?? []), spotId] }),
          {},
        ),
      )
      redoWrapped()
    }
    return (
      <div className="space-y-section">
        <SlideHeading title="Kindl sent" subtitle="Your anonymous votes are in and now help crown Munich’s favourites." />
        <ul className="row-list">
          {result.kindls.map(({ challengeKey, spotId }) => {
            const spotName = getSpot(challengeKey, spotId)?.name ?? spotId
            const spotPhotos = photosOf(challengeKey, spotId)
            return (
              <li key={challengeKey + spotId} className="flex items-center gap-3 py-3">
                <KindlIcon className="size-6 shrink-0 text-reward" />
                <div className="min-w-0 flex-1">
                  <p className="leading-snug font-semibold">{spotName}</p>
                  <p className="text-sm text-muted">
                    {candidates.find((entry) => entry.challenge.key === challengeKey)?.challenge.title}
                  </p>
                </div>
                {spotPhotos.length > 0 && (
                  <SpotPhotoButton photos={spotPhotos} spotName={spotName} onOpen={() => onOpenPhotos(spotPhotos)} />
                )}
              </li>
            )
          })}
        </ul>
        <Button variant="ghost" size="cta" className="text-reward hover:bg-surface-muted hover:text-reward" onClick={changeVotes}>
          Change my votes
        </Button>
      </div>
    )
  }

  // Functional update: quick successive taps must not overwrite each other.
  const toggle = (challengeKey: string, spotId: string, tokens: number) =>
    onChange((previous) => {
      const chosen = previous[challengeKey] ?? []
      let next = chosen
      if (chosen.includes(spotId)) next = chosen.filter((id) => id !== spotId)
      else if (chosen.length < tokens) next = [...chosen, spotId]
      else if (tokens === 1) next = [spotId]
      return { ...previous, [challengeKey]: next }
    })

  const earned = candidates.reduce((sum, entry) => sum + kindlTokens(entry.visitedSpotIds.size), 0)

  return (
    <div className="space-y-section">
      <div>
        <SlideHeading title="Hand out your Kindl" subtitle="Time to crown your favourites! Here’s how it works:" />
        <StepStrip steps={kindlSteps} label="How Kindl work">
          You earned <span className="font-semibold text-foreground">{earned} Kindl</span> this month, at least one for every
          challenge you visited. Nobody sees who voted.
        </StepStrip>
      </div>
      {candidates.map(({ challenge, visitedSpotIds }) => {
        const tokens = kindlTokens(visitedSpotIds.size)
        const chosen = picks[challenge.key] ?? []
        const visitedSpots = challenge.spots.filter((spot) => visitedSpotIds.has(spot.id))
        return (
          <section key={challenge.key}>
            <PremiseHeader challenge={challenge} left={tokens - chosen.length} />
            <ul className="mt-3 grid grid-cols-2 gap-3">
              {visitedSpots.map((spot) => {
                const given = chosen.includes(spot.id)
                const spotPhotos = photosOf(challenge.key, spot.id)
                return (
                  <SpotCard
                    key={spot.id}
                    challenge={challenge}
                    spot={spot}
                    visitedAt={visitedOn(challenge.key, spot.id)}
                    photos={spotPhotos}
                    given={given}
                    blocked={!given && chosen.length >= tokens && tokens > 1}
                    onToggle={() => toggle(challenge.key, spot.id, tokens)}
                    onOpenPhotos={() => onOpenPhotos(spotPhotos)}
                  />
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function PremiseHeader({ challenge, left }: { challenge: Challenge; left: number }) {
  return (
    // Sticky offsets start below the scroller's pt-3, so -top-3 pins the header flush under the top bar.
    <header className="sticky -top-3 z-10 -mx-page bg-surface px-page pt-1 pb-3">
      <div className="flex items-start gap-3">
        <Crest className="w-8">
          <Pictogram challenge={challenge} className="size-4" />
        </Crest>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg leading-tight">{challenge.title}</h3>
          <p className="mt-0.5 text-sm text-muted">{challenge.question}</p>
        </div>
      </div>
      <p
        className={cn(
          'mt-3 inline-flex items-center gap-1.5 rounded-pill py-1 pr-3.5 pl-2 text-sm font-semibold',
          left > 0 ? 'bg-reward text-on-reward' : 'bg-surface-muted text-foreground',
        )}
      >
        {left > 0 ? <KindlIcon className="size-4" /> : <Check className="size-4" strokeWidth={3} />}
        {left > 0 ? `${left} Kindl left to give` : 'All Kindl given'}
      </p>
    </header>
  )
}

interface SpotCardProps {
  challenge: Challenge
  spot: Spot
  visitedAt?: number
  photos: VisitPhoto[]
  given: boolean
  blocked: boolean
  onToggle: () => void
  onOpenPhotos: () => void
}

function SpotCard({ challenge, spot, visitedAt, photos, given, blocked, onToggle, onOpenPhotos }: SpotCardProps) {
  const cover = photos[0]
  return (
    <li
      className={cn(
        'flex flex-col overflow-hidden rounded-card bg-surface-muted ring-2 transition-shadow',
        given ? 'ring-reward' : 'ring-transparent',
        blocked && 'opacity-45',
      )}
    >
      <button
        type="button"
        onClick={cover ? onOpenPhotos : onToggle}
        disabled={!cover && blocked}
        aria-label={cover ? `See ${withCount(photos.length, 'photo')} from ${spot.name}` : `Give ${spot.name} a Kindl`}
        className="relative block aspect-[4/5] w-full text-left text-on-scrim"
      >
        {cover ? (
          <img src={cover.full} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-brand bg-rauten pb-12">
            <Crest tone="reward" className="w-12">
              <Pictogram challenge={challenge} className="size-6" />
            </Crest>
          </span>
        )}
        {photos.length > 1 && (
          <span className="absolute top-2 right-2 flex min-w-6 items-center justify-center rounded-pill bg-reward px-1.5 py-0.5 text-xs font-bold text-on-reward tabular-nums">
            {photos.length}
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-scrim/85 to-transparent px-3 pt-10 pb-2.5">
          <span className="line-clamp-2 block leading-snug font-semibold">{spot.name}</span>
          {visitedAt && <span className="block text-xs opacity-80">{formatDay(visitedAt)}</span>}
        </span>
      </button>
      <button
        type="button"
        aria-pressed={given}
        disabled={blocked}
        onClick={onToggle}
        className={cn(
          'flex h-11 items-center justify-center gap-1.5 text-sm font-semibold transition-colors',
          given ? 'bg-reward text-on-reward' : 'active:bg-surface',
        )}
      >
        <KindlIcon className="size-4" />
        {given ? 'Kindl given' : 'Give Kindl'}
      </button>
    </li>
  )
}

function SpotPhotoButton({ photos, spotName, onOpen }: { photos: VisitPhoto[]; spotName: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`See ${withCount(photos.length, 'photo')} from ${spotName}`}
      className="relative size-12 shrink-0"
    >
      <img src={photos[0].thumbnail} alt="" className="size-full rounded-control object-cover" />
      {photos.length > 1 && (
        <span className="absolute -right-1.5 -bottom-1.5 flex min-w-5 items-center justify-center rounded-pill bg-reward px-1 text-xs font-bold text-on-reward tabular-nums">
          {photos.length}
        </span>
      )}
    </button>
  )
}

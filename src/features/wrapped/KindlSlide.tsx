import type { Dispatch, SetStateAction } from 'react'
import { Check } from 'lucide-react'
import { getSpot } from '@/data'
import { KindlIcon } from '@/components/KindlIcon'
import { Pictogram } from '@/components/Pictogram'
import { withCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { activeChallenges, kindlTokens } from '@/state/selectors'
import { SlideHeading } from './SlideHeading'
import type { VisitPhoto } from './useVisitPhotos'

/** challengeId → spot IDs that get a Kindl */
export type KindlPicks = Record<string, string[]>

interface KindlSlideProps {
  picks: KindlPicks
  onChange: Dispatch<SetStateAction<KindlPicks>>
  photos: VisitPhoto[]
  onOpenPhotos: (photos: VisitPhoto[]) => void
}

export function KindlSlide({ picks, onChange, photos, onOpenPhotos }: KindlSlideProps) {
  const { state } = useApp()
  const candidates = activeChallenges(state).filter((entry) => entry.visitedSpotIds.size > 0)
  const photosOf = (challengeId: string, spotId: string) =>
    photos.filter((photo) => photo.challengeId === challengeId && photo.spotId === spotId)
  const photoButton = (challengeId: string, spotId: string, spotName: string) => {
    const spotPhotos = photosOf(challengeId, spotId)
    return (
      spotPhotos.length > 0 && (
        <SpotPhotoButton photos={spotPhotos} spotName={spotName} onOpen={() => onOpenPhotos(spotPhotos)} />
      )
    )
  }

  if (candidates.length === 0) {
    return (
      <div className="space-y-section">
        <SlideHeading title="Hand out your Kindl" />
        <p className="text-muted">Visit a challenge spot first. Your Kindl votes unlock with your first visit.</p>
      </div>
    )
  }

  if (state.wrapped) {
    return (
      <div className="space-y-section">
        <SlideHeading
          title="Kindl sent"
          subtitle="Your votes now count in the community ranking. Anonymous: no name, no location."
        />
        <ul className="row-list">
          {state.wrapped.kindls.map(({ challengeId, spotId }) => {
            const spotName = getSpot(challengeId, spotId)?.name ?? spotId
            return (
              <li key={challengeId + spotId} className="flex items-center gap-3 py-3">
                <KindlIcon className="size-6 shrink-0 text-reward" />
                <div className="min-w-0 flex-1">
                  <p className="leading-snug font-semibold">{spotName}</p>
                  <p className="text-sm text-muted">
                    {candidates.find((entry) => entry.challenge.id === challengeId)?.challenge.title}
                  </p>
                </div>
                {photoButton(challengeId, spotId, spotName)}
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  // Functional update: quick successive taps must not overwrite each other.
  const toggle = (challengeId: string, spotId: string, tokens: number) =>
    onChange((previous) => {
      const chosen = previous[challengeId] ?? []
      let next = chosen
      if (chosen.includes(spotId)) next = chosen.filter((id) => id !== spotId)
      else if (chosen.length < tokens) next = [...chosen, spotId]
      else if (tokens === 1) next = [spotId]
      return { ...previous, [challengeId]: next }
    })

  return (
    <div className="space-y-section">
      <SlideHeading
        title="Hand out your Kindl"
        subtitle="The Münchner Kindl is Munich's own symbol. You get one per 3 spots visited: give them to the places that made your month. Votes are anonymous."
      />
      {candidates.map(({ challenge, visitedSpotIds }) => {
        const tokens = kindlTokens(visitedSpotIds.size)
        const chosen = picks[challenge.id] ?? []
        const visitedSpots = challenge.spots.filter((spot) => visitedSpotIds.has(spot.id))
        return (
          <div key={challenge.id}>
            <div className="flex items-center gap-2">
              <Pictogram category={challenge.category} className="size-5 shrink-0 text-reward" />
              <h3 className="min-w-0 flex-1 font-semibold">{challenge.title}</h3>
              <span className="flex items-center gap-0.5" aria-label={`${tokens - chosen.length} of ${tokens} Kindl left`}>
                {Array.from({ length: tokens }, (_, index) => (
                  <KindlIcon key={index} outline={index < chosen.length} className="size-5 text-reward" />
                ))}
              </span>
            </div>
            <ul className="mt-2 row-list">
              {visitedSpots.map((spot) => {
                const given = chosen.includes(spot.id)
                const blocked = !given && chosen.length >= tokens && tokens > 1
                return (
                  <li key={spot.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={given}
                      disabled={blocked}
                      onClick={() => toggle(challenge.id, spot.id, tokens)}
                      className="-ml-2 flex min-w-0 flex-1 items-center gap-3 rounded-control py-3 pl-2 text-left transition-colors active:bg-surface-muted disabled:opacity-45"
                    >
                      <span
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-pill transition-colors',
                          given ? 'bg-reward text-on-reward' : 'border border-subtle text-muted',
                        )}
                      >
                        <KindlIcon className="size-5" />
                      </span>
                      <span className={cn('min-w-0 flex-1 leading-snug', given && 'font-semibold')}>{spot.name}</span>
                      {given && <Check className="size-5 shrink-0 text-reward" />}
                    </button>
                    {photoButton(challenge.id, spot.id, spot.name)}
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

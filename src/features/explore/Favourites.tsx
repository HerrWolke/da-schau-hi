import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { withCount } from '@/lib/format'
import { useApp } from '@/state/context'
import { gaveKindl, standingKey, type SpotStanding } from './leaderboard'
import { StandingRow } from './StandingRow'
import { usePaged } from './usePaged'

const SPOTS_PER_PAGE = 10

interface FavouritesProps {
  title: string
  intro?: ReactNode
  standings: SpotStanding[]
  showPremise: boolean
  onOpenSpot: (standing: SpotStanding) => void
  onOpenPremise: (challengeKey: string) => void
}

export function Favourites({ title, intro, standings, showPremise, onOpenSpot, onOpenPremise }: FavouritesProps) {
  const { state } = useApp()
  const { visible, remaining, showMore } = usePaged(standings, SPOTS_PER_PAGE)
  if (standings.length === 0) return null

  return (
    <section>
      <h2 className="font-display text-[22px] leading-tight">{title}</h2>
      {intro && <div className="mt-3">{intro}</div>}
      <ol className="mt-3 row-list">
        {visible.map((standing, index) => (
          <li key={standingKey(standing)}>
            <StandingRow
              standing={standing}
              rank={index + 1}
              yourKindl={gaveKindl(state.communitySubmissions, standing.challenge.key, standing.spot.id)}
              showPremise={showPremise}
              onOpen={onOpenSpot}
              onOpenPremise={onOpenPremise}
            />
          </li>
        ))}
      </ol>
      {remaining > 0 && (
        <Button variant="secondary" size="cta" onClick={showMore} className="mt-4">
          Show {withCount(Math.min(remaining, SPOTS_PER_PAGE), 'more spot')}
        </Button>
      )}
    </section>
  )
}

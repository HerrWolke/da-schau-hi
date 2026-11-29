import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { CURRENT_MONTH, type Challenge } from '@/data'
import { KindlIcon } from '@/components/KindlIcon'
import { PictogramTile } from '@/components/Pictogram'
import { Button } from '@/components/ui/button'
import { monthLabel, monthName, withCount } from '@/lib/format'
import { useApp } from '@/state/context'
import { hasFreeSlot, offeredChallenges } from '@/state/selectors'
import type { SpotStanding } from './leaderboard'
import { usePaged } from './usePaged'
import { kindlVotesCopy } from './votes'

interface PremiseCardProps {
  challenge: Challenge
  /** This challenge's rated spots, best first. */
  rated: SpotStanding[]
  focused: boolean
  onOpenPremise: (challengeKey: string) => void
}

/** A challenge's premise, its winner and how to bring it into the current month. */
export function PremiseCard({ challenge, rated, focused, onOpenPremise }: PremiseCardProps) {
  const winner = rated[0]
  const when =
    challenge.month === CURRENT_MONTH ? 'This month' : challenge.month === 'evergreen' ? null : `Ran in ${monthLabel(challenge.month)}`

  return (
    <article className="rounded-card border border-subtle bg-surface p-card-roomy">
      <div className="flex items-start gap-4">
        <PictogramTile challenge={challenge} />
        <div className="min-w-0 flex-1">
          <h3 className="pt-1 font-display text-lg leading-tight">{challenge.title}</h3>
          {when && <p className="mt-0.5 text-sm text-muted">{when}</p>}
        </div>
      </div>
      <p className="mt-4 text-[15px] leading-relaxed">{challenge.subtitle}</p>
      {winner && <MunichsPick winner={winner} />}
      <div className="mt-5 space-y-2">
        <PremiseAction challenge={challenge} />
        {!focused && rated.length > 0 && (
          <Button variant="ghost" size="cta" className="text-brand" onClick={() => onOpenPremise(challenge.key)}>
            See all {rated.length} rated spots
          </Button>
        )}
      </div>
    </article>
  )
}

function MunichsPick({ winner }: { winner: SpotStanding }) {
  return (
    <div className="mt-4 flex items-start gap-3 rounded-control bg-surface-inset p-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-reward text-on-reward">
        <KindlIcon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted">Munich’s pick</p>
        <p className="leading-snug font-semibold">{winner.spot.name}</p>
        <p className="mt-0.5 text-sm text-muted">{kindlVotesCopy(winner)}</p>
      </div>
    </div>
  )
}

function PremiseAction({ challenge }: { challenge: Challenge }) {
  const { state, activateChallenge, addChallenge } = useApp()
  const picked = state.picks.some((pick) => pick.challengeKey === challenge.key)
  const offered = offeredChallenges(state).some((offer) => offer.key === challenge.key)

  if (picked) return <Status>You’re on it this month.</Status>

  if (!offered || hasFreeSlot(state)) {
    return (
      <Button
        size="cta"
        onClick={() => {
          if (!offered) activateChallenge(challenge.key)
          addChallenge(challenge.key)
        }}
      >
        Activate challenge
      </Button>
    )
  }

  if (state.picks.length === 0) return <Status>On offer. You’ll find it in your challenge picker.</Status>
  return (
    <Status>
      On offer. Pick it up from{' '}
      <Link to="/" className="font-semibold text-brand">
        {monthName(CURRENT_MONTH)}
      </Link>{' '}
      when a slot is free.
    </Status>
  )
}

function Status({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-sm">
      <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={3} />
      <span>{children}</span>
    </p>
  )
}

const PREMISES_PER_PAGE = 3

export function PremiseList({
  title,
  intro,
  challenges,
  ratedOf,
  focused,
  onOpenPremise,
}: {
  title?: string
  intro?: string
  challenges: Challenge[]
  ratedOf: (challengeKey: string) => SpotStanding[]
  focused: boolean
  onOpenPremise: (challengeKey: string) => void
}) {
  const { visible, remaining, showMore } = usePaged(challenges, PREMISES_PER_PAGE)
  if (challenges.length === 0) return null

  return (
    <section className="space-y-4">
      {title && (
        <div>
          <h2 className="font-display text-[22px] leading-tight">{title}</h2>
          {intro && <p className="mt-1.5 text-[15px] text-muted">{intro}</p>}
        </div>
      )}
      {visible.map((challenge) => (
        <PremiseCard
          key={challenge.key}
          challenge={challenge}
          rated={ratedOf(challenge.key)}
          focused={focused}
          onOpenPremise={onOpenPremise}
        />
      ))}
      {remaining > 0 && (
        <Button variant="secondary" size="cta" onClick={showMore}>
          Show {withCount(Math.min(remaining, PREMISES_PER_PAGE), 'more challenge')}
        </Button>
      )}
    </section>
  )
}

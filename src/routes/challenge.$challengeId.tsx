import { useState } from 'react'
import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router'
import { Check, ChevronLeft, Navigation } from 'lucide-react'
import { getChallenge, type Spot } from '@/data'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Pictogram } from '@/components/Pictogram'
import { TallyRing } from '@/components/TallyRing'
import { cn } from '@/lib/utils'
import { useApp } from '@/state/context'
import { activeChallenges, challengeStatus, type Visit } from '@/state/model'

export const Route = createFileRoute('/challenge/$challengeId')({
  loader: ({ params }) => {
    const challenge = getChallenge(params.challengeId)
    if (!challenge) throw notFound()
    return challenge
  },
  component: ChallengePage,
})

function ChallengePage() {
  const challenge = Route.useLoaderData()
  const { state, openCheckIn } = useApp()
  const active = activeChallenges(state).find((a) => a.challenge.id === challenge.id)

  const visitsBySpot = new Map<string, Visit>(
    state.visits.filter((v) => v.challengeId === challenge.id).map((v) => [v.spotId, v]),
  )
  const count = active?.visitedSpotIds.size ?? 0
  const target = challenge.targetVisits
  const assigned = active
    ? active.pick.assignedSpotIds.flatMap((id) => challenge.spots.find((s) => s.id === id) ?? [])
    : []
  const extra = active ? challenge.spots.filter((s) => !active.pick.assignedSpotIds.includes(s.id)) : challenge.spots

  const logVisit = active
    ? (spot: Spot) => openCheckIn({ challengeId: challenge.id, spotId: spot.id, source: 'manual' })
    : undefined

  return (
    <section className="space-y-section">
      <Link to="/" className="-ml-1 inline-flex items-center gap-0.5 text-sm text-muted">
        <ChevronLeft className="size-4" />
        All challenges
      </Link>

      <div className="flex items-center gap-5">
        <TallyRing
          size={92}
          stroke={7}
          groups={[{ total: target, filled: count }]}
          label={`${Math.min(count, target)} of ${target} visits`}
        >
          <Pictogram
            category={challenge.category}
            className={cn('size-7', active?.completed ? 'text-on-reward' : 'text-brand')}
          />
          <span className="mt-0.5 text-xs font-semibold tabular-nums">
            {Math.min(count, target)}/{target}
          </span>
        </TallyRing>
        <div className="min-w-0">
          <h1 className="font-display text-2xl leading-tight">{challenge.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {active ? challengeStatus(count, target) : "Not one of this month's picks"}
          </p>
        </div>
      </div>

      <p className="text-[15px]">{challenge.subtitle}</p>

      {active && (
        <SpotList
          title="Your spots"
          note="Dealt to you at random. Visit any 3."
          spots={assigned}
          visits={visitsBySpot}
          onLog={logVisit}
        />
      )}
      <SpotList
        title={active ? 'More spots' : 'Spots'}
        note={active ? 'Not dealt to you, but visits here count too.' : undefined}
        spots={extra}
        visits={visitsBySpot}
        onLog={logVisit}
      />

      <p className="text-xs text-muted">Spot list from {challenge.dataSource}</p>

      {active && !active.completed && <DropChallenge challengeId={challenge.id} title={challenge.title} visits={count} />}
    </section>
  )
}

/** Dropping is always possible, but asks first because it deletes this challenge's visits and photos. */
function DropChallenge({ challengeId, title, visits }: { challengeId: string; title: string; visits: number }) {
  const { dropChallenge } = useApp()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="mx-auto block text-sm font-medium text-danger"
      >
        Drop this challenge
      </button>
      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent showCloseButton={false} className="gap-5 rounded-sheet p-6 shadow-popover">
          <div>
            <DialogTitle className="font-display text-xl leading-tight">Drop {title}?</DialogTitle>
            <DialogDescription className="mt-2 text-sm text-muted">
              {visits > 0
                ? `Your ${visits} logged ${visits === 1 ? 'visit' : 'visits'} and any photos for this challenge will be deleted. `
                : ''}
              You can pick up a different challenge afterwards.
            </DialogDescription>
          </div>
          <div className="flex flex-col gap-2">
            <Button
              className="h-12 w-full rounded-control bg-danger text-base font-semibold text-on-danger hover:bg-danger/90"
              onClick={() => {
                dropChallenge(challengeId)
                setConfirming(false)
                navigate({ to: '/' })
              }}
            >
              Drop challenge
            </Button>
            <Button variant="ghost" className="h-10 w-full rounded-control" onClick={() => setConfirming(false)}>
              Keep it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

interface SpotListProps {
  title: string
  note?: string
  spots: Spot[]
  visits: Map<string, Visit>
  onLog?: (spot: Spot) => void
}

function SpotList({ title, note, spots, visits, onLog }: SpotListProps) {
  if (spots.length === 0) return null
  return (
    <div>
      <h2 className="font-display text-lg leading-tight">{title}</h2>
      {note && <p className="mt-0.5 text-sm text-muted">{note}</p>}
      <ul className="mt-2 divide-y divide-subtle border-y border-subtle">
        {spots.map((spot) => (
          <SpotRow key={spot.id} spot={spot} visit={visits.get(spot.id)} onLog={onLog} />
        ))}
      </ul>
    </div>
  )
}

const visitDate = (at: number) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

function SpotRow({ spot, visit, onLog }: { spot: Spot; visit?: Visit; onLog?: (spot: Spot) => void }) {
  return (
    <li className="flex gap-3 py-4">
      <span
        className={cn(
          'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill',
          visit ? 'bg-reward text-on-reward' : 'border-2 border-subtle',
        )}
      >
        {visit && <Check className="size-3.5" strokeWidth={3.5} />}
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">{spot.name}</p>
        <p className="text-sm text-muted">{spot.district}</p>
        <p className="mt-1.5 text-sm">{spot.hint}</p>

        <div className="mt-3 flex items-center gap-4">
          {visit ? (
            <span className="text-sm font-medium">Visited {visitDate(visit.at)}</span>
          ) : (
            onLog && (
              <Button size="sm" className="h-8 rounded-control px-3" onClick={() => onLog(spot)}>
                Log visit
              </Button>
            )
          )}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lng}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand"
          >
            <Navigation className="size-3.5" />
            Directions
          </a>
        </div>
      </div>

      {visit?.photo && (
        <img src={visit.photo} alt={`Your photo at ${spot.name}`} className="size-16 shrink-0 rounded-control object-cover" />
      )}
    </li>
  )
}

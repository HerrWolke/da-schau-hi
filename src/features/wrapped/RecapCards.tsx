import type { ReactNode, Ref } from 'react'
import { CURRENT_MONTH } from '@/data'
import { KindlIcon } from '@/components/KindlIcon'
import { TallyRing } from '@/components/TallyRing'
import { APP_TAGLINE, Wordmark } from '@/components/Wordmark'
import { formatDay, monthLabel, monthName, pluralWord, withCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import { goalRingGroups, type ActiveChallenge } from '@/state/selectors'
import { MunichSkyline } from './MunichScene'
import { photoCaption } from './PhotoCarousel'
import type { TopSpot } from './topSpots'
import type { VisitPhoto } from './useVisitPhotos'

const month = monthName(CURRENT_MONTH)

/** 9:16 story card; everything inside is drawn into the shared image, so it carries its own branding. */
function CardFrame({ cardRef, children }: { cardRef: Ref<HTMLDivElement>; children: ReactNode }) {
  return (
    <div
      ref={cardRef}
      className="flex aspect-[9/16] w-[272px] shrink-0 snap-center flex-col overflow-hidden rounded-sheet bg-brand bg-rauten p-5 text-on-brand"
    >
      <div className="flex items-start justify-between">
        <div className="leading-none">
          <Wordmark className="text-xl leading-none" />
          <p className="mt-1 text-[11px] text-on-brand-muted">{APP_TAGLINE}</p>
        </div>
        <span className="rounded-pill bg-reward px-2.5 py-1 text-[11px] font-semibold text-on-reward">
          {monthLabel(CURRENT_MONTH)}
        </span>
      </div>
      <div className="mt-5 flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}

function CardTitle({ children }: { children: ReactNode }) {
  return <h3 className="font-display text-[26px] leading-[1.05]">{children}</h3>
}

interface NumbersCardProps {
  cardRef: Ref<HTMLDivElement>
  active: ActiveChallenge[]
  done: number
  visits: number
  newPlaces: number
  kindlsGiven: number
}

export function NumbersCard({ cardRef, active, done, visits, newPlaces, kindlsGiven }: NumbersCardProps) {
  const lines: [number, string][] = [
    [visits, pluralWord(visits, 'visit')],
    [newPlaces, pluralWord(newPlaces, 'new place')],
    [kindlsGiven, 'Kindl given'],
  ]
  return (
    <CardFrame cardRef={cardRef}>
      <CardTitle>My {month} in Minga</CardTitle>
      <div className="flex flex-1 items-center justify-center">
        <TallyRing size={132} stroke={10} groups={goalRingGroups(active)} label={withCount(done, 'challenge') + ' done'}>
          <span className="font-display text-5xl leading-none tabular-nums">{done}</span>
          <span className="mt-1 text-[11px] text-on-brand-muted">{pluralWord(done, 'challenge')} done</span>
        </TallyRing>
      </div>
      <ul className="row-list">
        {lines.map(([count, label]) => (
          <li key={label} className="flex items-baseline gap-2 py-2">
            <span className="font-display text-3xl leading-none tabular-nums">{count}</span>
            <span className="text-sm text-on-brand-muted">{label}</span>
          </li>
        ))}
      </ul>
    </CardFrame>
  )
}

export function TopSpotsCard({ cardRef, spots }: { cardRef: Ref<HTMLDivElement>; spots: TopSpot[] }) {
  return (
    <CardFrame cardRef={cardRef}>
      <CardTitle>My top spots</CardTitle>
      {spots.length > 0 ? (
        <ol className="mt-4 row-list">
          {spots.map((entry, index) => (
            <li key={entry.key} className="flex items-center gap-3 py-2.5">
              <span
                className={cn(
                  'w-5 shrink-0 font-display text-2xl leading-none tabular-nums',
                  index === 0 ? 'text-reward' : 'text-on-brand-muted',
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] leading-snug font-semibold">{entry.spot.name}</span>
                <span className="block truncate text-xs text-on-brand-muted">{entry.spot.district}</span>
              </span>
              {entry.gotKindl && <KindlIcon className="size-5 shrink-0 text-reward" />}
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-on-brand-muted">Your first spot is waiting. Check one off and it lands here.</p>
      )}
    </CardFrame>
  )
}

export function MemoryCard({ cardRef, photo }: { cardRef: Ref<HTMLDivElement>; photo?: VisitPhoto }) {
  return (
    <CardFrame cardRef={cardRef}>
      {photo ? (
        <>
          <img src={photo.full} alt="" className="min-h-0 w-full flex-1 rounded-card object-cover" />
          <p className="mt-3 font-display text-lg leading-tight">{photoCaption(photo)}</p>
          <p className="mt-0.5 text-xs text-on-brand-muted">My favourite moment, {formatDay(photo.takenAt)}</p>
        </>
      ) : (
        <>
          <CardTitle>My {month} memory</CardTitle>
          <div className="-mx-5 flex flex-1 items-end">
            <MunichSkyline scene="viewfinder" />
          </div>
        </>
      )}
    </CardFrame>
  )
}

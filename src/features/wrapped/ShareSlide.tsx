import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { CURRENT_MONTH } from '@/data'
import { TallyRing } from '@/components/TallyRing'
import { DialogTitle } from '@/components/ui/dialog'
import { APP_NAME, APP_TAGLINE, Wordmark } from '@/components/Wordmark'
import { monthLabel, monthName, pluralWord, withCount } from '@/lib/format'
import { shareText } from '@/lib/share'
import { goalRingGroups } from '@/state/selectors'
import { useMonthStats } from './useMonthStats'

const month = monthName(CURRENT_MONTH)

export function ShareSlide() {
  const { active, completed, visits, keptPlaces, photos, kindlsGiven } = useMonthStats()
  const [copied, setCopied] = useState(false)
  const done = completed.length
  const stats: [number, string][] = [
    [visits, pluralWord(visits, 'visit')],
    [done, pluralWord(done, 'challenge done', 'challenges done')],
    [keptPlaces, pluralWord(keptPlaces, 'new place')],
    [kindlsGiven, 'Kindl given'],
  ]

  const share = async () => {
    const text =
      `My ${month} in Munich with ${APP_NAME}: ${withCount(visits, 'visit')}, ${withCount(done, 'challenge')} done, ` +
      `${withCount(keptPlaces, 'new place')} and ${kindlsGiven} Münchner Kindl handed out. ${APP_TAGLINE}.`
    setCopied((await shareText(`My ${month} on ${APP_NAME}`, text)) === 'copied')
  }

  return (
    <div className="space-y-section">
      <DialogTitle className="sr-only">Share your {month}</DialogTitle>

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
            <span className="mt-1 text-xs text-on-brand-muted">{pluralWord(done, 'challenge')}</span>
          </TallyRing>
        </div>

        {photos.length > 0 && (
          <div className="mb-4 grid grid-cols-3 gap-1">
            {photos.slice(0, 3).map((visit) => (
              <img
                key={visit.challengeId + visit.spotId}
                src={visit.photo}
                alt=""
                className="aspect-square w-full rounded-control object-cover"
              />
            ))}
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          {stats.map(([count, label]) => (
            <div key={label}>
              <dt className="sr-only">{label}</dt>
              <dd className="font-display text-3xl leading-none tabular-nums">{count}</dd>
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
      {copied && <p className="text-center text-sm text-muted">Copied to clipboard</p>}
    </div>
  )
}

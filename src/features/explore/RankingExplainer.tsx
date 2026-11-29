import { Disclosure } from '@/components/Disclosure'
import { KindlIcon } from '@/components/KindlIcon'
import { cn } from '@/lib/utils'
import { MIN_VISITS_TO_RANK } from './leaderboard'
import { RankBadge } from './StandingRow'

const SAMPLE_VISITORS = 10
const examples = [
  { name: 'Quiet gem', kindls: 5 },
  { name: 'Crowded classic', kindls: 2 },
]

export function RankingExplainer() {
  return (
    <Disclosure icon={<KindlIcon className="size-4 shrink-0" />} label="How the ranking works">
      <div className="rounded-card bg-surface-inset p-card">
        <p className="text-sm">
          Every visitor can give a spot their Kindl. Spots rank by how many of their visitors did, so a quiet gem can beat a
          crowded classic.
        </p>
        <ol className="mt-4 space-y-3">
          {examples.map((example, index) => (
            <li key={example.name} className="flex items-center gap-3">
              <RankBadge rank={index + 1} className="size-8 text-base" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{example.name}</p>
                <p className="mt-1 flex gap-0.5" aria-hidden="true">
                  {Array.from({ length: SAMPLE_VISITORS }, (_, visitor) => (
                    <KindlIcon
                      key={visitor}
                      outline={visitor >= example.kindls}
                      className={cn('size-4', visitor < example.kindls ? 'text-reward' : 'text-muted')}
                    />
                  ))}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {example.kindls} of every {SAMPLE_VISITORS} visitors gave it their Kindl
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted">A spot joins the ranking after {MIN_VISITS_TO_RANK} visits.</p>
      </div>
    </Disclosure>
  )
}

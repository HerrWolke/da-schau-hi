import { Check } from 'lucide-react'
import { getChallenge, type PastMonth } from '@/data'
import { Pictogram } from '@/components/Pictogram'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { monthLabel, pluralWord } from '@/lib/format'
import { MONTHLY_GOAL } from '@/state/model'
import { MonthRing } from './MonthRing'

interface MonthSheetProps {
  month: PastMonth | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function MonthSheet({ month, open, onOpenChange }: MonthSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-content rounded-t-sheet">{month && <MonthDetail past={month} />}</DrawerContent>
    </Drawer>
  )
}

function MonthDetail({ past }: { past: PastMonth }) {
  const done = past.completed.length
  const lines: [number, string][] = [
    [past.totalVisits, pluralWord(past.totalVisits, 'visit')],
    [past.placesDiscovered, pluralWord(past.placesDiscovered, 'new place')],
    [past.kindlsGiven, 'Kindl given'],
  ]

  return (
    <div className="overflow-y-auto px-page pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <DrawerHeader className="px-0 group-data-[swipe-axis=y]/drawer-popup:text-left">
        <DrawerTitle className="font-display text-2xl leading-tight">{monthLabel(past.month)}</DrawerTitle>
        <DrawerDescription className="text-[15px] text-muted">{past.highlight}</DrawerDescription>
      </DrawerHeader>

      <div className="mt-2 flex items-center gap-5">
        <MonthRing done={done} size="lg" />
        <ul className="min-w-0 flex-1 space-y-1.5">
          {lines.map(([count, label]) => (
            <li key={label} className="flex items-baseline gap-2">
              <span className="w-8 shrink-0 text-right font-display text-2xl leading-none tabular-nums">{count}</span>
              <span className="text-sm text-muted">{label}</span>
            </li>
          ))}
        </ul>
      </div>

      <h3 className="mt-section font-display text-lg leading-tight">
        {done >= MONTHLY_GOAL ? 'Monthly goal reached' : `${done} of ${MONTHLY_GOAL} challenges done`}
      </h3>
      {done > 0 ? (
        <ul className="mt-2 row-list">
          {past.completed.map((completed) => {
            const challenge = completed.challengeKey ? getChallenge(completed.challengeKey) : undefined
            return (
              <li key={completed.challengeKey ?? completed.title} className="flex items-center gap-3 py-3">
                <Pictogram category={challenge?.category ?? ''} className="size-6 shrink-0 text-reward" />
                <span className="min-w-0 flex-1 font-semibold">{completed.title}</span>
                <Check className="size-5 shrink-0 text-success" strokeWidth={3} />
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-muted">No challenge finished this month.</p>
      )}
    </div>
  )
}

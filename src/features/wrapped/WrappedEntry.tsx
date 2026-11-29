import { ChevronRight } from 'lucide-react'
import { KindlIcon } from '@/components/KindlIcon'
import { recapSeed } from '@/data'
import { monthName } from '@/lib/format'
import { useApp } from '@/state/context'
import { recapResult } from '@/state/recap'

export function WrappedEntry() {
  const { state, openWrapped } = useApp()
  return (
    <button
      type="button"
      onClick={openWrapped}
      className="surface-inverse flex w-full items-center gap-4 rounded-card bg-rauten p-card text-left transition-transform active:scale-[0.99]"
    >
      <KindlIcon className="size-10 shrink-0 text-reward" />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg leading-tight">Your {monthName(recapSeed.month)} Wrapped</span>
        <span className="mt-0.5 block text-sm text-muted">
          {recapResult(state) ? 'Your recap and Kindl votes.' : 'Your month in review, and your Kindl votes to hand out.'}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </button>
  )
}

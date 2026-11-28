import { CURRENT_MONTH, monthLabel } from '@/data'
import { Wordmark } from '@/components/Wordmark'

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 bg-brand pt-[env(safe-area-inset-top)] text-on-brand shadow-bar">
      <div className="flex h-topbar items-center justify-between px-page">
        <div className="flex flex-col leading-none select-none">
          <Wordmark className="text-xl" />
          <span className="mt-1 text-[11px] text-on-brand-muted">Your Monthly Munich Recap</span>
        </div>
        <span className="rounded-pill bg-reward px-2.5 py-1 text-xs font-semibold text-on-reward">
          {monthLabel(CURRENT_MONTH)}
        </span>
      </div>
    </header>
  )
}

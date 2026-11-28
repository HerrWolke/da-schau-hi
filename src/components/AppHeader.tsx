import { CURRENT_MONTH, monthLabel } from '@/data'
import { APP_TAGLINE, Wordmark } from '@/components/Wordmark'

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 bg-brand bg-rauten pt-[env(safe-area-inset-top)] text-on-brand shadow-bar">
      <div className="flex h-topbar items-center justify-between px-page">
        <div className="flex flex-col leading-none select-none">
          <Wordmark className="text-xl leading-none" />
          <span className="mt-0.5 text-xs leading-none font-medium text-on-brand-muted">{APP_TAGLINE}</span>
        </div>
        <span className="rounded-pill bg-reward px-2.5 py-1 text-xs font-semibold text-on-reward">
          {monthLabel(CURRENT_MONTH)}
        </span>
      </div>
    </header>
  )
}

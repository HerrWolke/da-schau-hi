import { useRef, useState } from 'react'
import { CURRENT_MONTH } from '@/data'
import { APP_TAGLINE, Wordmark } from '@/components/Wordmark'
import { DemoDrawer } from '@/features/demo/DemoDrawer'
import { monthLabel } from '@/lib/format'

const TRIPLE_TAP_WINDOW_MS = 800

export function AppHeader() {
  const [demoOpen, setDemoOpen] = useState(false)
  const tapTimes = useRef<number[]>([])

  const onWordmarkTap = () => {
    const now = Date.now()
    tapTimes.current = [...tapTimes.current.filter((tapTime) => now - tapTime < TRIPLE_TAP_WINDOW_MS), now]
    if (tapTimes.current.length >= 3) {
      tapTimes.current = []
      setDemoOpen(true)
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-brand bg-rauten pt-[env(safe-area-inset-top)] text-on-brand shadow-bar [view-transition-name:app-header]">
      <div className="flex h-topbar items-center justify-between px-page">
        <button type="button" onClick={onWordmarkTap} className="flex flex-col text-left leading-none select-none">
          <Wordmark className="text-xl leading-none" />
          <span className="mt-0.5 text-xs leading-none font-medium text-on-brand-muted">{APP_TAGLINE}</span>
        </button>
        <span className="rounded-pill bg-reward px-2.5 py-1 text-xs font-semibold text-on-reward">
          {monthLabel(CURRENT_MONTH)}
        </span>
      </div>
      <DemoDrawer open={demoOpen} onOpenChange={setDemoOpen} />
    </header>
  )
}

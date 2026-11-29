import { useRef, useState } from 'react'
import { CalendarDays } from 'lucide-react'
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
        <button type="button" onClick={onWordmarkTap} className="flex items-center gap-2.5 text-left leading-none select-none">
          <img src="/favicon.png" alt="" className="size-10 shrink-0 rounded-pill ring-2 ring-on-brand/80" draggable={false} />
          <span className="flex flex-col">
            <Wordmark className="text-xl leading-none" />
            <span className="mt-0.5 text-xs leading-none font-medium text-on-brand-muted">{APP_TAGLINE}</span>
          </span>
        </button>
        <span className="flex items-center gap-1.5 rounded-pill bg-reward py-1 pr-3 pl-2.5 font-display text-[13px] text-on-reward ring-1 ring-on-reward/15 ring-inset">
          <CalendarDays className="size-3.5" strokeWidth={2.5} />
          {monthLabel(CURRENT_MONTH)}
        </span>
      </div>
      <DemoDrawer open={demoOpen} onOpenChange={setDemoOpen} />
    </header>
  )
}

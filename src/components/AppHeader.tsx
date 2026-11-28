import { useRef, useState } from 'react'
import { CURRENT_MONTH, monthLabel } from '@/data'
import { DemoDrawer } from '@/components/DemoDrawer'
import { APP_TAGLINE, Wordmark } from '@/components/Wordmark'

export function AppHeader() {
  const [demoOpen, setDemoOpen] = useState(false)
  const taps = useRef<number[]>([])

  // Hidden demo tools: tap the wordmark 3 times quickly.
  const onWordmarkTap = () => {
    const now = Date.now()
    taps.current = [...taps.current.filter((t) => now - t < 800), now]
    if (taps.current.length >= 3) {
      taps.current = []
      setDemoOpen(true)
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-brand bg-rauten pt-[env(safe-area-inset-top)] text-on-brand shadow-bar">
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

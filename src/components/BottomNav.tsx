import { Link, useRouterState } from '@tanstack/react-router'
import { CalendarDays, Compass, UserRound, type LucideIcon } from 'lucide-react'
import { CURRENT_MONTH, monthName } from '@/data'
import { cn } from '@/lib/utils'

const tabs: { to: '/' | '/explore' | '/profile'; label: string; icon: LucideIcon; match: (path: string) => boolean }[] = [
  { to: '/', label: monthName(CURRENT_MONTH), icon: CalendarDays, match: (p) => p === '/' || p.startsWith('/challenge') },
  { to: '/explore', label: 'Explore', icon: Compass, match: (p) => p.startsWith('/explore') },
  { to: '/profile', label: 'Profile', icon: UserRound, match: (p) => p.startsWith('/profile') },
]

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <nav className="sticky bottom-0 z-40 border-t border-subtle bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="grid grid-cols-3">
        {tabs.map(({ to, label, icon: Icon, match }) => {
          const active = match(pathname)
          return (
            <li key={to}>
              <Link
                to={to}
                className={cn(
                  'flex h-tabbar flex-col items-center justify-center gap-1 text-xs font-medium transition-colors',
                  active ? 'text-brand' : 'text-muted hover:text-foreground',
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
                {label}
                <span className={cn('h-0.5 w-6 rounded-pill', active ? 'bg-reward' : 'bg-transparent')} />
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

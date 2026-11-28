import { Link, useRouterState } from '@tanstack/react-router'
import { CalendarDays, Compass, UserRound, type LucideIcon } from 'lucide-react'
import { CURRENT_MONTH } from '@/data'
import { monthName } from '@/lib/format'
import { cn } from '@/lib/utils'

interface Tab {
  to: '/' | '/explore' | '/profile'
  label: string
  icon: LucideIcon
  isActive: (path: string) => boolean
}

const tabs: Tab[] = [
  {
    to: '/',
    label: monthName(CURRENT_MONTH),
    icon: CalendarDays,
    isActive: (path) => path === '/' || path.startsWith('/challenge'),
  },
  { to: '/explore', label: 'Explore', icon: Compass, isActive: (path) => path.startsWith('/explore') },
  { to: '/profile', label: 'Profile', icon: UserRound, isActive: (path) => path.startsWith('/profile') },
]

export function BottomNav() {
  const pathname = useRouterState({ select: (routerState) => routerState.location.pathname })

  return (
    <nav className="sticky bottom-0 z-40 border-t border-subtle bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="grid grid-cols-3">
        {tabs.map(({ to, label, icon: Icon, isActive }) => {
          const active = isActive(pathname)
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

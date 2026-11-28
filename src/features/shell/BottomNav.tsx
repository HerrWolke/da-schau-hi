import { Link, useRouterState } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { activeTabIndex, tabs, tabTransition } from './tabs'

export function BottomNav() {
  const pathname = useRouterState({ select: (routerState) => routerState.location.pathname })
  const currentIndex = activeTabIndex(pathname)

  return (
    <nav className="sticky bottom-0 z-40 border-t border-subtle bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur [view-transition-name:bottom-nav]">
      <ul className="grid grid-cols-3">
        {tabs.map(({ to, label, icon: Icon }, index) => {
          const active = index === currentIndex
          return (
            <li key={to}>
              <Link
                to={to}
                viewTransition={tabTransition(currentIndex, index)}
                className={cn(
                  'flex h-tabbar flex-col items-center justify-center gap-1 text-xs font-medium transition-colors',
                  active ? 'text-brand' : 'text-muted hover:text-foreground',
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
                {label}
                <span
                  className={cn('h-0.5 w-6 rounded-pill', active ? 'bg-reward [view-transition-name:tab-indicator]' : 'bg-transparent')}
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

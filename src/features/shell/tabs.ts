import { CalendarDays, Compass, UserRound, type LucideIcon } from 'lucide-react'
import { CURRENT_MONTH } from '@/data'
import { monthName } from '@/lib/format'

export interface Tab {
  to: '/' | '/explore' | '/profile'
  label: string
  icon: LucideIcon
  isActive: (path: string) => boolean
}

export const tabs: Tab[] = [
  {
    to: '/',
    label: monthName(CURRENT_MONTH),
    icon: CalendarDays,
    isActive: (path) => path === '/' || path.startsWith('/challenge'),
  },
  { to: '/explore', label: 'Explore', icon: Compass, isActive: (path) => path.startsWith('/explore') },
  { to: '/profile', label: 'Profile', icon: UserRound, isActive: (path) => path.startsWith('/profile') },
]

export function activeTabIndex(path: string): number {
  return tabs.findIndex((tab) => tab.isActive(path))
}

/** View transition that slides the page content towards the target tab (styled in index.css). */
export function tabTransition(fromIndex: number, toIndex: number) {
  if (fromIndex < 0 || fromIndex === toIndex) return undefined
  return { types: [toIndex > fromIndex ? 'tab-forward' : 'tab-back'] }
}

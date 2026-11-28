import { useRef, type TouchEvent } from 'react'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { activeTabIndex, tabs, tabTransition } from './tabs'

const MIN_DISTANCE = 64
// Android's back gesture lives on the screen edges.
const EDGE_GUARD = 24

function insideHorizontalScroller(target: EventTarget | null): boolean {
  for (let element = target instanceof Element ? target : null; element; element = element.parentElement) {
    const overflowX = getComputedStyle(element).overflowX
    if ((overflowX === 'auto' || overflowX === 'scroll') && element.scrollWidth > element.clientWidth) return true
  }
  return false
}

export function useTabSwipe() {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (routerState) => routerState.location.pathname })
  const start = useRef<{ x: number; y: number } | null>(null)

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0]
    const nearEdge = touch.clientX < EDGE_GUARD || touch.clientX > window.innerWidth - EDGE_GUARD
    const ignored = event.touches.length > 1 || nearEdge || insideHorizontalScroller(event.target)
    start.current = ignored ? null : { x: touch.clientX, y: touch.clientY }
  }

  const onTouchEnd = (event: TouchEvent) => {
    if (!start.current) return
    const touch = event.changedTouches[0]
    const deltaX = touch.clientX - start.current.x
    const deltaY = touch.clientY - start.current.y
    start.current = null
    if (Math.abs(deltaX) < MIN_DISTANCE || Math.abs(deltaX) < Math.abs(deltaY) * 1.5) return

    const current = activeTabIndex(pathname)
    const target = current + (deltaX < 0 ? 1 : -1)
    if (current < 0 || target < 0 || target >= tabs.length) return
    navigate({ to: tabs[target].to, viewTransition: tabTransition(current, target) })
  }

  const onTouchCancel = () => {
    start.current = null
  }

  return { onTouchStart, onTouchEnd, onTouchCancel }
}

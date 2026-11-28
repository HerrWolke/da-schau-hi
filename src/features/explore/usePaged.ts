import { useState } from 'react'

export function usePaged<Item>(items: Item[], pageSize: number) {
  const [shownCount, setShownCount] = useState(pageSize)
  return {
    visible: items.slice(0, shownCount),
    remaining: Math.max(0, items.length - shownCount),
    showMore: () => setShownCount((count) => count + pageSize),
  }
}

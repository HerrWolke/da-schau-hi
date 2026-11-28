import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Solid 24px-grid pictograms in the spirit of Otl Aicher's Munich '72 set. Unknown categories get a pin.

const shapes: Record<string, ReactNode> = {
  // Christmas tree
  Seasonal: (
    <>
      <path d="M12 2 17 8h-2l4 5.5h-2.5l4 5.5h-17l4-5.5H5L9 8H7Z" />
      <rect x="10.75" y="19" width="2.5" height="3.5" />
    </>
  ),
  // Maßkrug
  'Food & Drink': (
    <>
      <circle cx="6.6" cy="7" r="2.6" />
      <circle cx="10.2" cy="5.6" r="3" />
      <circle cx="13.4" cy="7.2" r="2.2" />
      <path
        fillRule="evenodd"
        d="M4 8h11.5v11.5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19.5Zm3.2 3.5v6.5h1.5v-6.5Zm3.6 0v6.5h1.5v-6.5Z"
      />
      <path d="M15.5 10H18a3 3 0 0 1 3 3v2.5a3 3 0 0 1-3 3h-2.5v-2H18a1 1 0 0 0 1-1V13a1 1 0 0 0-1-1h-2.5Z" />
    </>
  ),
  // Museum portico
  Culture: (
    <>
      <path d="M12 2 22 7.5H2Z" />
      <rect x="3" y="8.5" width="18" height="1.6" />
      <rect x="4" y="11.2" width="2.6" height="6.8" />
      <rect x="8.5" y="11.2" width="2.6" height="6.8" />
      <rect x="12.9" y="11.2" width="2.6" height="6.8" />
      <rect x="17.4" y="11.2" width="2.6" height="6.8" />
      <rect x="2" y="19" width="20" height="2.6" />
    </>
  ),
  // Alps with sun
  Outdoors: (
    <>
      <circle cx="18" cy="5.5" r="2.5" />
      <path d="M1.5 21 9 8.5l4.2 7 2.6-3.8L22.5 21Z" />
    </>
  ),
}

const pin = (
  <path
    fillRule="evenodd"
    d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z"
  />
)

export function PictogramTile({ category, className }: { category: string; className?: string }) {
  return (
    <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-control bg-brand text-on-brand', className)}>
      <Pictogram category={category} className="size-7" />
    </span>
  )
}

export function Pictogram({ category, className }: { category: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {shapes[category] ?? pin}
    </svg>
  )
}

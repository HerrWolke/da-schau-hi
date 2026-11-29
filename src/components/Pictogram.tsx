import type { ReactNode } from 'react'
import type { ChallengeData } from '@/data/types'
import { cn } from '@/lib/utils'

const shapes: Record<string, ReactNode> = {
  // Christmas tree
  'Seasonal Markets': (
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
  'Culture & Arts': (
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
  // Binoculars
  viewpoint: (
    <>
      <path d="M3.6 12 4.4 4.5a1 1 0 0 1 1-.9h2.2a1 1 0 0 1 1 .9l.8 7.5Zm11 0 .8-7.5a1 1 0 0 1 1-.9h2.2a1 1 0 0 1 1 .9l.8 7.5Z" />
      <rect x="8.8" y="7.4" width="6.4" height="4" />
      <path
        fillRule="evenodd"
        d="M6.5 10.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Zm11-2.6a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z"
      />
    </>
  ),
  // Wooden Rodel
  sled: (
    <g transform="translate(0 1.5)">
      <rect x="3.5" y="6.5" width="13" height="3.2" rx="1" />
      <path d="M5.2 9.5h2.6l.5 6.2H5.7Zm7.5 0h2.6l-.5 6.2h-2.6Z" />
      <path d="M1.5 14.6h15.6a2.6 2.6 0 0 0 2.6-2.6V9.4a1.2 1.2 0 0 0-1.2-1.2h-.4V5.6h.4A3.8 3.8 0 0 1 22.3 9.4V12a5.2 5.2 0 0 1-5.2 5.2H1.5Z" />
    </g>
  ),
  // Deciduous tree dropping a leaf
  tree: (
    <>
      <path d="M11 2.2a5.3 5.3 0 0 1 5 3.6 4.4 4.4 0 0 1 1.2 8.6H4.6a4.2 4.2 0 0 1 .9-8.3A5.3 5.3 0 0 1 11 2.2Z" />
      <path d="M9.9 13.5h2.2v8.7H9.9Z" />
      <path d="m11.6 16.6 3-2.4 1.2 1.4-3 2.4Z" />
      <path d="M16.4 22.4c-.4-3.2 1.6-5.6 5.6-6.1.4 3.3-1.7 5.7-5.6 6.1Z" />
    </>
  ),
  // Ice skate
  'Sport & Wellness': (
    <>
      <path d="M5 3h6.5v7.2l6.3 3.1c1.7.9 2.7 2.3 2.7 4V19H5Z" />
      <path d="M7 19.8h1.8v1.4H7Zm9.4 0h1.8v1.4h-1.8Z" />
      <rect x="2.5" y="20.6" width="19.5" height="1.9" rx=".95" />
    </>
  ),
  // St. Martin lantern on its stick
  'Bavarian Traditions': (
    <>
      <path d="m1.5 4.6 13.6-3.1.4 1.6L1.9 6.2Z" />
      <path d="M11.3 3h1.4v4.2h-1.4Z" />
      <rect x="8.2" y="6.6" width="7.6" height="1.8" rx=".5" />
      <path
        fillRule="evenodd"
        d="M12 8.2c4.1 0 7 2.6 7 6.2s-2.9 6.2-7 6.2-7-2.6-7-6.2 2.9-6.2 7-6.2Zm0 2.4c-1.6 1.8-2.4 3.1-2.4 4.3a2.4 2.4 0 0 0 4.8 0c0-1.2-.8-2.5-2.4-4.3Z"
      />
      <rect x="8.2" y="20.4" width="7.6" height="1.8" rx=".5" />
    </>
  ),
  // Laptop
  'Tech & Innovation': (
    <>
      <path fillRule="evenodd" d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v10h-17V6A1.5 1.5 0 0 1 5 4.5Zm1 2.2v7.1h12V6.7Zm3.2 2.1 1.3 1.1-1.8 1.6 1.8 1.6-1.3 1.1-3-2.7Zm5.6 0 3 2.7-3 2.7-1.3-1.1 1.8-1.6-1.8-1.6Z" />
      <path d="M1.5 17.2h21l-1.2 2.3H2.7Z" />
    </>
  ),
  // Leaf
  'Sustainable Living': (
    <path
      fillRule="evenodd"
      d="M21 2.5c-9.6 0-16.8 4.6-16.8 12 0 1.6.4 3 1.1 4.2L2.8 21.2l1.5 1.5 2.4-2.4c1.3.8 2.9 1.3 4.6 1.3 8 0 10.6-8.6 9.7-19.1ZM8.4 18.4l7.9-9.6 1.2 1-7.9 9.5Z"
    />
  ),
}

const pin = (
  <path
    fillRule="evenodd"
    d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z"
  />
)

type PictogramSubject = Pick<ChallengeData, 'category' | 'tags' | 'season'>

// Tags and season refine broad categories like "Outdoors & Walks"; unknown ones fall back to a pin.
function shapeFor(challenge: PictogramSubject | undefined): ReactNode {
  if (!challenge) return pin
  if (challenge.tags.includes('Views')) return shapes.viewpoint
  if (challenge.category === 'Outdoors & Walks') {
    return challenge.season === 'winter' && challenge.tags.includes('Active') ? shapes.sled : shapes.tree
  }
  return shapes[challenge.category] ?? pin
}

export function PictogramTile({ challenge, className }: { challenge: PictogramSubject | undefined; className?: string }) {
  return (
    <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-control bg-brand text-on-brand', className)}>
      <Pictogram challenge={challenge} className="size-7" />
    </span>
  )
}

export function Pictogram({ challenge, className }: { challenge: PictogramSubject | undefined; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {shapeFor(challenge)}
    </svg>
  )
}

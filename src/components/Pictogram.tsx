import type { ReactNode } from 'react'
import type { ChallengeData } from '@/data/types'
import { cn } from '@/lib/utils'
import { Crest } from './Crest'

const shapes: Record<string, ReactNode> = {
  // Market stall with a scalloped awning
  'Seasonal Markets': (
    <>
      <path d="M4 3.5h16l2.5 5.5h-21Z" />
      <path d="M1.5 9h21v.6a2.6 2.6 0 0 1-5.25 0 2.6 2.6 0 0 1-5.25 0 2.6 2.6 0 0 1-5.25 0 2.6 2.6 0 0 1-5.25 0Z" />
      <rect x="3" y="11" width="2.2" height="10.5" />
      <rect x="18.8" y="11" width="2.2" height="10.5" />
      <rect x="3" y="15" width="18" height="6.5" rx=".6" />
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
  // Tree
  'Outdoors & Walks': (
    <>
      <path d="M12 1.8a5.3 5.3 0 0 1 5 3.6 4.4 4.4 0 0 1 1.2 8.6H5.6a4.2 4.2 0 0 1 .9-8.3A5.3 5.3 0 0 1 12 1.8Z" />
      <path d="M10.9 13h2.2v9.2h-2.2Z" />
      <path d="m12.6 16.4 3-2.4 1.2 1.4-3 2.4Z" />
    </>
  ),
  // Runner, Munich '72 style
  'Sport & Wellness': (
    <>
      <circle cx="15" cy="3.8" r="2.3" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m13.6 8.2-2.8 5.6m2.6-5.3 3 2.3 2.6-1.3m-5.8-1.1-3.6.9-1.7 2.6m2.1 2.6 3.6 2.4-.8 4.2m-2.8-6.6-2.1 4-4 .9"
      />
    </>
  ),
  // Bavarian Rautenmuster: a framed lozenge checker
  'Bavarian Traditions': (
    <g transform="rotate(45 12 12)">
      <rect x="4.2" y="4.2" width="15.6" height="15.6" rx=".6" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <rect x="5.6" y="5.6" width="3.2" height="3.2" />
      <rect x="12" y="5.6" width="3.2" height="3.2" />
      <rect x="8.8" y="8.8" width="3.2" height="3.2" />
      <rect x="15.2" y="8.8" width="3.2" height="3.2" />
      <rect x="5.6" y="12" width="3.2" height="3.2" />
      <rect x="12" y="12" width="3.2" height="3.2" />
      <rect x="8.8" y="15.2" width="3.2" height="3.2" />
      <rect x="15.2" y="15.2" width="3.2" height="3.2" />
    </g>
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

type PictogramSubject = Pick<ChallengeData, 'category'>

// One glyph per category, so new challenges need no drawing; unknown categories fall back to a pin.
function shapeFor(challenge: PictogramSubject | undefined): ReactNode {
  return (challenge && shapes[challenge.category]) ?? pin
}

export function PictogramTile({ challenge, className }: { challenge: PictogramSubject | undefined; className?: string }) {
  return (
    <Crest className={cn('w-11', className)}>
      <Pictogram challenge={challenge} className="size-6" />
    </Crest>
  )
}

export function Pictogram({ challenge, className }: { challenge: PictogramSubject | undefined; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {shapeFor(challenge)}
    </svg>
  )
}

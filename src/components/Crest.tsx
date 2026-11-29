import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const tones = {
  brand: { fill: 'var(--brand)', accent: 'var(--reward)', content: 'text-on-brand' },
  reward: { fill: 'var(--reward)', accent: 'var(--on-reward)', content: 'text-on-reward' },
}

/** Munich coat-of-arms shield with a fine inner line; its content sits in the shield's visual centre. */
export function Crest({
  tone = 'brand',
  className,
  children,
}: {
  tone?: keyof typeof tones
  className?: string
  children?: ReactNode
}) {
  const colors = tones[tone]
  return (
    <span className={cn('relative inline-block aspect-[40/46] shrink-0', className)}>
      <svg viewBox="0 0 40 46" aria-hidden="true" className="absolute inset-0 size-full">
        <path
          fill={colors.fill}
          d="M2 4.5A2.5 2.5 0 0 1 4.5 2h31A2.5 2.5 0 0 1 38 4.5V22c0 11.6-8.4 19.3-18 22C10.4 41.3 2 33.6 2 22Z"
        />
        <path
          fill="none"
          stroke={colors.accent}
          strokeOpacity={tone === 'reward' ? 0.3 : 0.75}
          strokeWidth="1.4"
          d="M5.5 5.5h29V22c0 9.5-6.7 15.9-14.5 18.4C12.2 37.9 5.5 31.5 5.5 22Z"
        />
      </svg>
      <span className={cn('absolute inset-0 flex items-center justify-center pb-[12%]', colors.content)}>{children}</span>
    </span>
  )
}

import { cn } from '@/lib/utils'

export const APP_NAME = 'DaSchauHi'
export const APP_TAGLINE = 'Minga’s Hidden Gems'

/** Bavarian "Da schau hi!" means "Look over there!". "Da" and "Hi" are set in gold. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-stretch-112% tracking-tight', className)}>
      <span className="font-extrabold text-reward">Da</span>
      <span className="font-normal">Schau</span>
      <span className="font-extrabold text-reward">Hi</span>
    </span>
  )
}

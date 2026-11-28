import { cn } from '@/lib/utils'

/** "Umanand" regular + "Da" bold gold. Bavarian: roaming around + arrived. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('tracking-tight', className)}>
      <span className="font-normal">Umanand</span>
      <span className="font-extrabold text-reward">Da</span>
    </span>
  )
}

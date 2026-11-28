import { cn } from '@/lib/utils'

/** Our name idea is bavarian for: roaming around + arrived. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-stretch-112% tracking-tight', className)}>
      <span className="font-normal">Umanand</span>
      <span className="font-extrabold text-reward">Da</span>
    </span>
  )
}

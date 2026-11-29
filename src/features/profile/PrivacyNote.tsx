import { useState } from 'react'
import { ChevronDown, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export function PrivacyNote() {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="privacy-note"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 rounded-pill bg-surface-muted py-1.5 pr-3 pl-2.5 text-sm font-semibold text-brand"
      >
        <ShieldCheck className="size-4 shrink-0" />
        100% on-device privacy
        <ChevronDown className={cn('size-4 shrink-0 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <p id="privacy-note" className="mt-2.5 text-sm text-muted duration-200 animate-in fade-in motion-reduce:animate-none">
          <span className="font-semibold text-foreground">Your GPS & photos never leave your phone.</span> The only thing
          shared is your anonymous Kindl vote: which spot, and whether it got a Kindl.
        </p>
      )}
    </div>
  )
}

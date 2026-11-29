import { useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

/** A compact pill that expands into an explanation below it. */
export function Disclosure({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 rounded-pill bg-surface-muted py-1.5 pr-3 pl-2.5 text-sm font-semibold text-brand transition-transform duration-100 active:scale-[0.97]"
      >
        {icon}
        {label}
        <ChevronDown className={cn('size-4 shrink-0 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div id={panelId} className="mt-2.5 duration-200 animate-in fade-in motion-reduce:animate-none">
          {children}
        </div>
      )}
    </div>
  )
}

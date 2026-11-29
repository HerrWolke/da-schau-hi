import { Fragment, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

export interface Step {
  visual: ReactNode
  caption: string
}

/** A short how-it-works sequence with arrows between steps; children add a line below. */
export function StepStrip({ steps, label, children }: { steps: Step[]; label: string; children?: ReactNode }) {
  return (
    <div className="mt-4 rounded-card bg-surface-inset p-card">
      <ol className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-start" aria-label={label}>
        {steps.map((step, index) => (
          <Fragment key={step.caption}>
            {index > 0 && <ChevronRight aria-hidden="true" className="mt-3 size-5 text-muted" />}
            <li className="flex flex-col items-center gap-2 text-center">
              <span className="flex h-12 items-center" aria-hidden="true">
                {step.visual}
              </span>
              <span className="text-[13px] leading-snug font-semibold">{step.caption}</span>
            </li>
          </Fragment>
        ))}
      </ol>
      {children && <p className="mt-4 text-sm text-balance text-muted">{children}</p>}
    </div>
  )
}

import { DialogTitle } from '@/components/ui/dialog'

export function SlideHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <DialogTitle className="font-display text-[28px] leading-[1.1]">{title}</DialogTitle>
      {subtitle && <p className="mt-2 text-[15px] text-muted">{subtitle}</p>}
    </div>
  )
}

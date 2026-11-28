import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Pictogram } from '@/components/Pictogram'
import { useApp } from '@/state/context'
import { ASSIGNED_SPOTS_PER_CHALLENGE, pickableChallenges } from '@/state/model'

/** Bottom sheet for picking up one more challenge mid-month. */
export function PickUpDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { state, addChallenge } = useApp()
  const options = pickableChallenges(state)

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-content rounded-t-sheet">
        <DrawerHeader className="px-page group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="font-display text-xl">Pick up a challenge</DrawerTitle>
          <DrawerDescription>
            You get {ASSIGNED_SPOTS_PER_CHALLENGE} random spots for it. Visit any 3 to complete it.
          </DrawerDescription>
        </DrawerHeader>
        <ul className="mt-2 divide-y divide-subtle overflow-y-auto border-t border-subtle px-page pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {options.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => {
                  addChallenge(c.id)
                  onOpenChange(false)
                }}
                className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-4 rounded-control px-2 py-4 text-left transition-colors active:bg-surface-muted"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-brand text-on-brand">
                  <Pictogram category={c.category} className="size-7" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-snug">{c.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{c.subtitle}</span>
                </span>
                <span className="shrink-0 rounded-control bg-surface-muted px-3 py-1.5 text-sm font-semibold text-brand">
                  Add
                </span>
              </button>
            </li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  )
}

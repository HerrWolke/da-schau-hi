import { PictogramTile } from '@/components/Pictogram'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { useApp } from '@/state/context'
import { ASSIGNED_SPOTS_PER_CHALLENGE } from '@/state/model'
import { pickableChallenges } from '@/state/selectors'

export function PickUpDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { state, addChallenge } = useApp()

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-content rounded-t-sheet">
        <DrawerHeader className="px-page group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="font-display text-xl">Pick up a challenge</DrawerTitle>
          <DrawerDescription>
            You get {ASSIGNED_SPOTS_PER_CHALLENGE} random spots for it. Visit any 3 to complete it.
          </DrawerDescription>
        </DrawerHeader>
        <ul className="mt-2 row-list overflow-y-auto border-b-0 px-page pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {pickableChallenges(state).map((challenge) => (
            <li key={challenge.key}>
              <button
                type="button"
                onClick={() => {
                  addChallenge(challenge.key)
                  onOpenChange(false)
                }}
                className="tap-row flex items-center gap-4 py-4"
              >
                <PictogramTile category={challenge.category} />
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug font-semibold">{challenge.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{challenge.subtitle}</span>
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

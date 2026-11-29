import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { Challenge } from '@/data'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { withCount } from '@/lib/format'
import { useApp } from '@/state/context'

export function DropChallenge({ challenge, visitedCount }: { challenge: Challenge; visitedCount: number }) {
  const { dropChallenge } = useApp()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)

  const drop = () => {
    dropChallenge(challenge.key)
    setConfirming(false)
    navigate({ to: '/' })
  }

  return (
    <>
      <button type="button" onClick={() => setConfirming(true)} className="mx-auto block text-sm font-medium text-danger">
        Drop this challenge
      </button>
      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <div>
            <DialogTitle className="font-display text-xl leading-tight">Drop {challenge.title}?</DialogTitle>
            <DialogDescription className="mt-2 text-sm text-muted">
              {visitedCount > 0 &&
                `Your ${withCount(visitedCount, 'logged visit')} and any photos for this challenge will be deleted. `}
              You can pick up a different challenge afterwards.
            </DialogDescription>
          </div>
          <div className="flex flex-col gap-2">
            <Button size="cta" variant="danger" onClick={drop}>
              Drop challenge
            </Button>
            <Button variant="ghost" className="h-10 w-full rounded-control" onClick={() => setConfirming(false)}>
              Keep it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

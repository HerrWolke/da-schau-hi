import { useRef, useState, type ChangeEvent } from 'react'
import { Camera, X } from 'lucide-react'
import { getChallenge, getSpot } from '@/data'
import { ChallengeRing } from '@/components/ChallengeRing'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { compressPhoto } from '@/lib/photo'
import { useApp } from '@/state/context'
import type { CheckInRequest } from '@/state/model'
import { challengeStatus, findActiveChallenge } from '@/state/selectors'

export function CheckInDialog() {
  const { checkIn, closeCheckIn } = useApp()
  // Keeps the last request so the content doesn't vanish mid close-animation; `openCount` resets the body per opening.
  const [shown, setShown] = useState<{ request: CheckInRequest; openCount: number } | null>(null)
  if (checkIn && checkIn !== shown?.request) setShown({ request: checkIn, openCount: (shown?.openCount ?? 0) + 1 })

  return (
    <Dialog open={checkIn !== null} onOpenChange={(open) => !open && closeCheckIn()}>
      <DialogContent>{shown && <CheckInBody key={shown.openCount} request={shown.request} />}</DialogContent>
    </Dialog>
  )
}

function CheckInBody({ request }: { request: CheckInRequest }) {
  const { state, logVisit, closeCheckIn } = useApp()
  const [photo, setPhoto] = useState<string>()
  const [photoUnreadable, setPhotoUnreadable] = useState(false)
  const [logged, setLogged] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const challenge = getChallenge(request.challengeKey)
  const spot = getSpot(request.challengeKey, request.spotId)
  if (!challenge || !spot) return null

  const visitedCount = findActiveChallenge(state, challenge.key)?.visitedSpotIds.size ?? 0
  const justCompleted = logged && visitedCount === challenge.targetVisits

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      setPhoto(await compressPhoto(file))
      setPhotoUnreadable(false)
    } catch {
      setPhotoUnreadable(true)
    }
  }

  const confirm = () => {
    logVisit({ ...request, photo })
    setLogged(true)
  }

  return (
    <>
      <div className="flex flex-col items-center text-center">
        <ChallengeRing challenge={challenge} visitedCount={visitedCount} size="md" />
        <DialogTitle className="mt-4 font-display text-xl leading-tight">
          {logged
            ? justCompleted
              ? 'Challenge complete!'
              : 'Visit logged'
            : request.source === 'manual'
              ? spot.name
              : `You're at ${spot.name}!`}
        </DialogTitle>
        <DialogDescription className="mt-1.5 text-sm text-muted">
          {logged
            ? justCompleted
              ? 'Extra visits still go into your recap.'
              : challengeStatus(visitedCount, challenge.targetVisits)
            : `Log visit to ${challenge.title}?`}
        </DialogDescription>
      </div>

      {logged ? (
        <Button size="cta" onClick={closeCheckIn}>
          Done
        </Button>
      ) : (
        <>
          <input ref={fileInput} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
          {photo ? (
            <div className="relative">
              <img src={photo} alt="Your photo" className="h-44 w-full rounded-control object-cover" />
              <button
                type="button"
                onClick={() => setPhoto(undefined)}
                aria-label="Remove photo"
                className="absolute top-0 right-0 flex size-11 items-center justify-center"
              >
                <span className="flex size-8 items-center justify-center rounded-pill bg-foreground/70 text-on-brand">
                  <X className="size-4" />
                </span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex h-20 w-full items-center justify-center gap-3 rounded-control border-2 border-dashed border-subtle text-left"
            >
              <Camera className="size-6 text-brand" />
              <span>
                <span className="block text-sm font-semibold">Add a photo</span>
                <span className="block text-xs text-muted">
                  {photoUnreadable ? "That photo couldn't be read. Try another." : 'Optional. It stays on this phone.'}
                </span>
              </span>
            </button>
          )}

          <div className="flex flex-col gap-2">
            <Button size="cta" onClick={confirm}>
              Log visit
            </Button>
            <Button variant="ghost" className="h-10 w-full rounded-control text-muted" onClick={closeCheckIn}>
              Not now
            </Button>
          </div>
        </>
      )}
    </>
  )
}

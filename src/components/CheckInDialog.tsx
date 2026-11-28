import { useRef, useState, type ChangeEvent } from 'react'
import { Camera, X } from 'lucide-react'
import { getChallenge, getSpot } from '@/data'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Pictogram } from '@/components/Pictogram'
import { TallyRing } from '@/components/TallyRing'
import { compressPhoto } from '@/lib/photo'
import { useApp, type CheckInRequest } from '@/state/context'
import { challengeStatus } from '@/state/model'

/**
 * One-tap check-in: confirm the visit, optionally attach a photo (kept on-device).
 * Opened by the manual "Log visit" buttons now, and by the GPS watcher later.
 */
export function CheckInDialog() {
  const { checkIn, closeCheckIn } = useApp()
  // Keep the last request around so the content doesn't vanish during the close animation.
  // `n` gives each opening a fresh body (photo + logged state reset).
  const [shown, setShown] = useState<{ req: CheckInRequest; n: number } | null>(null)
  if (checkIn && checkIn !== shown?.req) setShown({ req: checkIn, n: (shown?.n ?? 0) + 1 })

  return (
    <Dialog open={checkIn !== null} onOpenChange={(open) => !open && closeCheckIn()}>
      <DialogContent showCloseButton={false} className="gap-5 rounded-sheet p-6 shadow-popover">
        {shown && <CheckInBody key={shown.n} req={shown.req} />}
      </DialogContent>
    </Dialog>
  )
}

function CheckInBody({ req }: { req: CheckInRequest }) {
  const { state, logVisit, closeCheckIn } = useApp()
  const [photo, setPhoto] = useState<string>()
  const [photoError, setPhotoError] = useState(false)
  const [logged, setLogged] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const challenge = getChallenge(req.challengeId)
  const spot = getSpot(req.challengeId, req.spotId)
  if (!challenge || !spot) return null

  const count = new Set(state.visits.filter((v) => v.challengeId === challenge.id).map((v) => v.spotId)).size
  const target = challenge.targetVisits
  const complete = count >= target
  const arrived = req.source !== 'manual'
  const justCompleted = logged && count === target

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setPhoto(await compressPhoto(file))
      setPhotoError(false)
    } catch {
      setPhotoError(true)
    }
  }

  const confirm = () => {
    logVisit({ ...req, photo })
    setLogged(true)
  }

  return (
    <>
      <div className="flex flex-col items-center text-center">
        <TallyRing
          size={84}
          stroke={7}
          groups={[{ total: target, filled: count }]}
          label={`${Math.min(count, target)} of ${target} visits`}
        >
          <Pictogram category={challenge.category} className={complete ? 'size-6 text-on-reward' : 'size-6 text-brand'} />
          <span className="mt-0.5 text-xs font-semibold tabular-nums">
            {Math.min(count, target)}/{target}
          </span>
        </TallyRing>

        {logged ? (
          <>
            <DialogTitle className="mt-4 font-display text-xl leading-tight">
              {justCompleted ? 'Challenge complete!' : 'Visit logged'}
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-sm text-muted">
              {justCompleted ? 'Extra visits still go into your recap.' : challengeStatus(count, target)}
            </DialogDescription>
          </>
        ) : (
          <>
            <DialogTitle className="mt-4 font-display text-xl leading-tight">
              {arrived ? `You're at ${spot.name}!` : spot.name}
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-sm text-muted">
              Log visit to {challenge.title}?
            </DialogDescription>
          </>
        )}
      </div>

      {logged ? (
        <Button className="h-12 w-full rounded-control text-base font-semibold" onClick={closeCheckIn}>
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
                className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-pill bg-foreground/70 text-on-brand"
                aria-label="Remove photo"
              >
                <X className="size-4" />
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
                  {photoError ? "That photo couldn't be read. Try another." : 'Optional. It stays on this phone.'}
                </span>
              </span>
            </button>
          )}

          <div className="flex flex-col gap-2">
            <Button className="h-12 w-full rounded-control text-base font-semibold" onClick={confirm}>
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

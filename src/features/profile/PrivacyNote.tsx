import { ShieldCheck } from 'lucide-react'
import { Disclosure } from '@/components/Disclosure'

export function PrivacyNote() {
  return (
    <Disclosure icon={<ShieldCheck className="size-4 shrink-0" />} label="100% on-device privacy">
      <p className="text-sm text-muted">
        <span className="font-semibold text-foreground">Your GPS & photos never leave your phone.</span> The only thing
        shared is your anonymous Kindl vote: which spot, and whether it got a Kindl.
      </p>
    </Disclosure>
  )
}

import { createFileRoute, notFound } from '@tanstack/react-router'
import { getChallenge } from '@/data'

export const Route = createFileRoute('/challenge/$challengeId')({
  loader: ({ params }) => {
    const challenge = getChallenge(params.challengeId)
    if (!challenge) throw notFound()
    return challenge
  },
  component: ChallengePage,
})

// Placeholder: spot lists + Log Visit arrive in step 4.
function ChallengePage() {
  const challenge = Route.useLoaderData()
  return (
    <section className="space-y-2">
      <p className="text-xs font-semibold tracking-wide text-brand uppercase">{challenge.category}</p>
      <h1 className="text-2xl font-bold tracking-tight">{challenge.title}</h1>
      <p className="text-sm text-muted">{challenge.subtitle}</p>
    </section>
  )
}

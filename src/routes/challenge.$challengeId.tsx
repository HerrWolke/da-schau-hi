import { createFileRoute, notFound } from '@tanstack/react-router'
import { getChallenge } from '@/data'
import { ChallengeDetail } from '@/features/challenges/ChallengeDetail'

export const Route = createFileRoute('/challenge/$challengeId')({
  loader: ({ params }) => {
    const challenge = getChallenge(params.challengeId)
    if (!challenge) throw notFound()
    return challenge
  },
  component: ChallengePage,
})

function ChallengePage() {
  return <ChallengeDetail challenge={Route.useLoaderData()} />
}

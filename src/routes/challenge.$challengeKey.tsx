import { createFileRoute, notFound } from '@tanstack/react-router'
import { getChallenge } from '@/data'
import { ChallengeDetail } from '@/features/challenges/ChallengeDetail'

export const Route = createFileRoute('/challenge/$challengeKey')({
  loader: ({ params }) => {
    const challenge = getChallenge(params.challengeKey)
    if (!challenge) throw notFound()
    return challenge
  },
  component: ChallengePage,
})

function ChallengePage() {
  return <ChallengeDetail challenge={Route.useLoaderData()} />
}

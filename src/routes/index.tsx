import { createFileRoute } from '@tanstack/react-router'
import { ChallengePicker } from '@/components/ChallengePicker'
import { MonthDashboard } from '@/components/MonthDashboard'
import { useApp } from '@/state/context'

export const Route = createFileRoute('/')({
  component: DashboardPage,
})

function DashboardPage() {
  const { state } = useApp()
  return state.picks.length === 0 ? <ChallengePicker /> : <MonthDashboard />
}

// Content contracts for the JSON files in src/data/.
// Teammates can hot-swap any JSON file as long as it matches these shapes.

/** "YYYY-MM" for a specific month, or "evergreen" for challenges available every month. */
export type ChallengeMonth = string

export interface Spot {
  id: string
  name: string
  district: string
  lat: number
  lng: number
  /** Check-in radius in meters. */
  radiusM: number
  hint: string
}

export interface Challenge {
  id: string
  month: ChallengeMonth
  category: string
  title: string
  subtitle: string
  /** Where the spot list comes from (e.g. an open-data portal). */
  dataSource: string
  /** Visits needed to complete the challenge. */
  targetVisits: number
  spots: Spot[]
}

/** Notable places outside challenges, detected passively for the recap. */
export interface BonusSpot {
  id: string
  name: string
  district: string
  lat: number
  lng: number
  radiusM: number
}

export type AchievementMetric = 'totalCompleted' | 'monthlyStreak' | 'maxInOneMonth' | 'kindlKingmaker'

export interface Achievement {
  id: string
  title: string
  description: string
  /** Emoji shown on the badge card. */
  icon: string
  metric: AchievementMetric
  /** Ascending thresholds, e.g. [1, 5, 15]. Each reached tier levels the badge up. */
  tiers: number[]
}

/** A finished month before the app's current month (seeds the profile history). */
export interface PastMonth {
  month: string
  completed: { challengeId?: string; title: string }[]
  totalVisits: number
  placesDiscovered: number
  kindlsGiven: number
  /** The user's own one-line note: their favourite memory from that month's challenges. */
  highlight: string
}

export interface AchievementsFile {
  badges: Achievement[]
  seedHistory: PastMonth[]
}

/** Aggregated, anonymous community data for one spot. */
export interface CommunityVote {
  challengeId: string
  spotId: string
  totalVisits: number
  kindls: number
}

/** One anonymous record submitted from the Month-End Wrapped (no user ID, no GPS). */
export interface CommunitySubmission {
  challengeId: string
  spotId: string
  gotKindl: boolean
}

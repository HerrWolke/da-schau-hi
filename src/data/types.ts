// Contracts for the JSON files in this folder. Swap the JSON freely as long as it matches.

export interface Spot {
  id: string
  name: string
  district: string
  lat: number
  lng: number
  radiusM: number
  hint: string
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

export interface Challenge {
  id: string
  /** "YYYY-MM", or "evergreen" for every month. */
  month: string
  category: string
  /** Vibes for Explore filters and search, e.g. "Cafés", "Views". */
  tags?: string[]
  /** Evergreen challenges that only make sense in some seasons; dated ones derive it from their month. */
  seasons?: Season[]
  title: string
  subtitle: string
  dataSource: string
  targetVisits: number
  spots: Spot[]
}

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
  metric: AchievementMetric
  /** Ascending thresholds, e.g. [1, 5, 15]. */
  tiers: number[]
}

export interface PastMonth {
  month: string
  completed: { challengeId?: string; title: string }[]
  totalVisits: number
  placesDiscovered: number
  kindlsGiven: number
  /** The user's favourite memory of that month. */
  highlight: string
}

export interface AchievementsFile {
  badges: Achievement[]
  seedHistory: PastMonth[]
}

export interface CommunityVote {
  challengeId: string
  spotId: string
  totalVisits: number
  kindls: number
}

/** Sent anonymously from the Month-End Wrapped: no user ID, no location. */
export interface CommunitySubmission {
  challengeId: string
  spotId: string
  gotKindl: boolean
}

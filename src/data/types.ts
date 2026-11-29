// Contracts for the JSON files in this folder. Swap the JSON freely as long as it matches.

export interface Spot {
  id: string
  name: string
  /** Munich Viertel, e.g. "Haidhausen", not the official Stadtbezirk "Au-Haidhausen". */
  district: string
  lat: number
  lng: number
  radiusM: number
  hint?: string
  /** Google Maps share link; without one the app searches the coordinates. */
  maps_link?: string
  website?: string
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

/** One month's run of a challenge, as stored in challenges.json. */
export interface ChallengeData {
  id: string
  /** "YYYY-MM", or "evergreen" for every month. */
  month: string
  category: string
  season: Season
  /** Vibes for Explore filters and search, e.g. "Cafés", "Views". */
  tags: string[]
  title: string
  subtitle: string
  /** Asked at month end when handing out Kindl. */
  question: string
  dataSource: string
  targetVisits: number
  spots: Spot[]
}

/** The same premise can return in later months, so a run is identified by its key: "id:month". */
export interface Challenge extends ChallengeData {
  key: string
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
  completed: { challengeKey?: string; title: string }[]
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
  challengeKey: string
  spotId: string
  totalVisits: number
  kindls: number
}

/** Sent anonymously from the Month-End Wrapped: no user ID, no location. */
export interface CommunitySubmission {
  challengeKey: string
  spotId: string
  gotKindl: boolean
}

/** Last month's activity, shown in the Month-End Wrapped. Times are ISO strings with their offset. */
export interface RecapSeed {
  month: string
  visits: { challengeKey: string; spotId: string; arrivedAt: string; leftAt: string }[]
  /** Bonus spots passed outside any challenge. */
  places: { bonusSpotId: string; at: string }[]
}

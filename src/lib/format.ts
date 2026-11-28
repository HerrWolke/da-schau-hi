export function formatDay(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** "2026-12" → "Dec 2026" */
export function monthLabel(month: string): string {
  const [year, monthIndex] = month.split('-').map(Number)
  return new Date(year, monthIndex - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

/** "2026-12" → "December" */
export function monthName(month: string): string {
  const [year, monthIndex] = month.split('-').map(Number)
  return new Date(year, monthIndex - 1, 1).toLocaleDateString('en-US', { month: 'long' })
}

export function pluralWord(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural
}

/** withCount(3, 'visit') → "3 visits" */
export function withCount(count: number, singular: string, plural?: string): string {
  return `${count} ${pluralWord(count, singular, plural)}`
}

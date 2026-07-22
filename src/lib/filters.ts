import type { Category, StrayEvent } from './events'

export type WhenFilter = 'all' | 'today' | 'week' | 'weekend'

export interface Filters {
  when: WhenFilter
  types: Category[]
  near: { lat: number; lng: number } | null
  search: string
}

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const NEAR_RADIUS_KM = 5

export function nextOccurrence(e: StrayEvent, from: Date): Date | null {
  if (!e.recurrence) {
    const ends = new Date(e.end_at ?? e.start_at)
    return ends >= from ? new Date(e.start_at) : null
  }
  const m = /^weekly-(sun|mon|tue|wed|thu|fri|sat)$/.exec(e.recurrence)
  if (!m) return null
  const start = new Date(e.start_at)
  const d = new Date(from)
  d.setHours(start.getHours(), start.getMinutes(), 0, 0)
  for (let i = 0; i < 8; i++) {
    if (d.getDay() === DAYS.indexOf(m[1]) && d >= from) return d
    d.setDate(d.getDate() + 1)
  }
  return null
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (x: number) => (x * Math.PI) / 180
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

function matchesWhen(e: StrayEvent, when: WhenFilter, now: Date): boolean {
  const occ = nextOccurrence(e, now)
  if (!occ) return false
  if (when === 'all') return true
  const daysAway = Math.round((startOfDay(occ) - startOfDay(now)) / 864e5)
  if (when === 'today') return daysAway === 0
  if (when === 'week') return daysAway < 7
  return daysAway < 7 && (occ.getDay() === 0 || occ.getDay() === 6) // weekend
}

export function filterEvents(events: StrayEvent[], f: Filters, now: Date): StrayEvent[] {
  const q = f.search.trim().toLowerCase()
  return events.filter(
    e =>
      matchesWhen(e, f.when, now) &&
      (f.types.length === 0 || f.types.includes(e.category)) &&
      (!f.near || haversineKm(f.near, e) <= NEAR_RADIUS_KM) &&
      (!q || `${e.title} ${e.venue_name} ${e.description}`.toLowerCase().includes(q)),
  )
}

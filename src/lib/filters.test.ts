import { describe, expect, test } from 'vitest'
import { gcalUrl, type StrayEvent } from './events'
import { filterEvents, nextOccurrence, type Filters } from './filters'

const base: StrayEvent = {
  id: '1', title: 'Cubbon Reads', description: 'silent reading', category: 'books',
  start_at: '2026-08-01T10:00:00+05:30', end_at: null, recurrence: null,
  venue_name: 'Cubbon Park', address: 'Kasturba Rd', lat: 12.9763, lng: 77.5929,
  source_url: null, price_tier: 'free', status: 'approved', created_at: '2026-07-01T00:00:00Z',
}
const ev = (o: Partial<StrayEvent>): StrayEvent => ({ ...base, ...o })
const now = new Date('2026-07-23T12:00:00+05:30') // a Thursday

describe('nextOccurrence', () => {
  test('one-off in the future returns its start', () => {
    expect(nextOccurrence(base, now)?.toISOString()).toBe(new Date(base.start_at).toISOString())
  })
  test('one-off already ended returns null', () => {
    expect(nextOccurrence(ev({ start_at: '2026-07-01T10:00:00+05:30' }), now)).toBeNull()
  })
  test('weekly-sat from a Thursday lands on the coming Saturday', () => {
    const d = nextOccurrence(ev({ recurrence: 'weekly-sat' }), now)!
    expect(d.getDay()).toBe(6)
    expect(d.getTime()).toBeGreaterThanOrEqual(now.getTime())
    expect(d.getTime() - now.getTime()).toBeLessThan(7 * 864e5)
  })
  test('weekly event same weekday but earlier time rolls to next week', () => {
    const thuMorning = ev({ recurrence: 'weekly-thu', start_at: '2026-07-02T09:00:00+05:30' })
    const d = nextOccurrence(thuMorning, now)!
    expect(d.getDay()).toBe(4)
    expect(d.getTime()).toBeGreaterThan(now.getTime())
  })
})

describe('filterEvents', () => {
  const events = [
    base, // Aug 1 books
    ev({ id: '2', category: 'music', start_at: '2026-07-23T19:00:00+05:30', title: 'Gig at Fandom' }),
    ev({ id: '3', category: 'comedy', recurrence: 'weekly-sat', title: 'Open mic', lat: 12.9352, lng: 77.6245 }),
    ev({ id: '4', category: 'music', start_at: '2026-07-01T19:00:00+05:30', title: 'Past gig' }),
  ]
  const all: Filters = { when: 'all', types: [], near: null, search: '' }

  test('all hides only ended events', () => {
    expect(filterEvents(events, { ...all }, now).map(e => e.id)).toEqual(['1', '2', '3'])
  })
  test('today keeps only events occurring today', () => {
    expect(filterEvents(events, { ...all, when: 'today' }, now).map(e => e.id)).toEqual(['2'])
  })
  test('weekend catches the weekly saturday event', () => {
    expect(filterEvents(events, { ...all, when: 'weekend' }, now).map(e => e.id)).toContain('3')
  })
  test('type filter', () => {
    expect(filterEvents(events, { ...all, types: ['music'] }, now).map(e => e.id)).toEqual(['2'])
  })
  test('near filter uses 5km radius', () => {
    const nearKoramangala = { lat: 12.93, lng: 77.62 }
    const ids = filterEvents(events, { ...all, near: nearKoramangala }, now).map(e => e.id)
    expect(ids).toContain('3')
    expect(ids).not.toContain('1')
  })
  test('search matches title/venue/description case-insensitively', () => {
    expect(filterEvents(events, { ...all, search: 'fandom' }, now).map(e => e.id)).toEqual(['2'])
  })
})

describe('gcalUrl', () => {
  test('one-off event uses start_at, no recur param', () => {
    const url = new URL(gcalUrl(base))
    const p = url.searchParams
    expect(p.get('dates')).toBe('20260801T043000Z/20260801T063000Z')
    expect(p.has('recur')).toBe(false)
  })
  test('recurring event with occ uses occ date and RRULE:FREQ=WEEKLY', () => {
    const recurring = ev({ recurrence: 'weekly-sat' })
    const occ = nextOccurrence(recurring, now)!
    const url = new URL(gcalUrl(recurring, occ))
    const p = url.searchParams
    expect(p.get('dates')?.startsWith(occ.toISOString().replace(/[-:]|\.\d{3}/g, ''))).toBe(true)
    expect(p.get('recur')).toBe('RRULE:FREQ=WEEKLY')
  })
})

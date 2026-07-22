'use client'
import { CATEGORIES, PRICE_LABELS, type StrayEvent } from '@/lib/events'
import { nextOccurrence } from '@/lib/filters'

const fmt = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  timeZone: 'Asia/Kolkata',
})

export default function ListView({
  events,
  onSelect,
}: {
  events: StrayEvent[]
  onSelect: (group: StrayEvent[]) => void
}) {
  const now = new Date()
  const sorted = [...events].sort(
    (a, b) => (nextOccurrence(a, now)?.getTime() ?? 0) - (nextOccurrence(b, now)?.getTime() ?? 0),
  )
  return (
    <main className="list-view">
      {sorted.map(e => {
        const occ = nextOccurrence(e, now)
        return (
          <button key={e.id} className="list-row" onClick={() => onSelect([e])}>
            <span className="list-emoji">{CATEGORIES[e.category]}</span>
            <span className="list-main">
              <b>{e.title}</b>
              <small>{occ ? fmt.format(occ) : ''}{e.recurrence ? ' · weekly' : ''} — {e.venue_name}</small>
            </span>
            <span className="badge">{PRICE_LABELS[e.price_tier]}</span>
          </button>
        )
      })}
      {sorted.length === 0 && (
        <p className="list-empty">
          <span className="empty-dog" aria-hidden="true">🐕</span>
          no strays found here — loosen the filters?
        </p>
      )}
    </main>
  )
}

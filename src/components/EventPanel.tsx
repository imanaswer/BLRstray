'use client'
import {
  CATEGORIES, PRICE_LABELS, gcalUrl, mapsUrl, waShareUrl, type StrayEvent,
} from '@/lib/events'
import { nextOccurrence } from '@/lib/filters'

const fmt = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  timeZone: 'Asia/Kolkata',
})

export default function EventPanel({
  group,
  onClose,
}: {
  group: StrayEvent[]
  onClose: () => void
}) {
  return (
    <aside className="event-panel">
      <button className="btn panel-close" onClick={onClose}>✕</button>
      {group.map(e => {
        const occ = nextOccurrence(e, new Date())
        return (
          <article key={e.id} className="event-card">
            <h3>{CATEGORIES[e.category]} {e.title}</h3>
            <p className="event-meta">
              <span className="badge">{PRICE_LABELS[e.price_tier]}</span>{' '}
              {occ ? fmt.format(occ) : 'ended'}
              {e.recurrence ? ' · repeats weekly' : ''}
            </p>
            <p className="event-venue">{e.venue_name}{e.address ? `, ${e.address}` : ''}</p>
            {e.description && <p>{e.description}</p>}
            <p className="event-links">
              <a href={gcalUrl(e, occ)} target="_blank" rel="noreferrer">📅 CALENDAR</a>
              <a href={mapsUrl(e)} target="_blank" rel="noreferrer">📍 DIRECTIONS</a>
              <a href={waShareUrl(e)} target="_blank" rel="noreferrer">💬 SHARE</a>
              {e.source_url && /^https?:\/\//i.test(e.source_url) && (
                <a href={e.source_url} target="_blank" rel="noreferrer">🔗 SOURCE</a>
              )}
            </p>
          </article>
        )
      })}
    </aside>
  )
}

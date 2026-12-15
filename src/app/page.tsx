'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { fetchApprovedEvents, type StrayEvent } from '@/lib/events'
import { filterEvents, nextOccurrence, type Filters } from '@/lib/filters'
import FilterBar from '@/components/FilterBar'
import ListView from '@/components/ListView'
import EventPanel from '@/components/EventPanel'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

const fmtWhen = (d: Date) =>
  d.toLocaleString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).toUpperCase()

const DEFAULT_FILTERS: Filters = { when: 'all', types: [], near: null, search: '' }

export default function Home() {
  const [events, setEvents] = useState<StrayEvent[] | null>(null)
  const [error, setError] = useState(false)
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [view, setView] = useState<'map' | 'list'>('map')
  const [selected, setSelected] = useState<StrayEvent[] | null>(null)

  const load = useCallback(() => {
    setError(false)
    fetchApprovedEvents().then(setEvents).catch(() => setError(true))
  }, [])
  useEffect(load, [load])

  const visible = useMemo(
    () => (events ? filterEvents(events, filters, new Date()) : []),
    [events, filters],
  )
  // the three soonest things you could actually go to, with their next date
  const upNext = useMemo(() => {
    const now = new Date()
    return (events ?? [])
      .map(e => ({ e, at: nextOccurrence(e, now) }))
      .filter((x): x is { e: StrayEvent; at: Date } => x.at !== null && x.at >= now)
      .sort((a, b) => a.at.getTime() - b.at.getTime())
      .slice(0, 3)
  }, [events])
  const onSelect = useCallback((group: StrayEvent[]) => setSelected(group), [])

  return (
    <div className="home">
      <FilterBar filters={filters} onChange={setFilters} view={view} onView={setView} />
      <div className="stage">
        {error && (
          <div className="notice">
            couldn&apos;t load events. <button className="btn" onClick={load}>retry</button>
          </div>
        )}
        {view === 'map' ? (
          <>
            <MapView events={visible} onSelect={onSelect} />
            <div className="stamp">ACTIVE<b>{visible.length}</b>EVENTS</div>
            {upNext.length > 0 && (
              <div className="ticker">
                <b>UP NEXT</b>
                {upNext.map(({ e, at }) => (
                  <button key={e.id} onClick={() => setSelected([e])}>
                    <span className="ticker-when">{fmtWhen(at)}</span>
                    {e.title}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <ListView events={visible} onSelect={onSelect} />
        )}
        {selected && <EventPanel group={selected} onClose={() => setSelected(null)} />}
      </div>
    </div>
  )
}

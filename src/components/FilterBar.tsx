'use client'
import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, NEIGHBORHOODS, type Category } from '@/lib/events'
import type { Filters, WhenFilter } from '@/lib/filters'

const WHEN_OPTIONS: [WhenFilter, string][] = [
  ['all', 'ANYTIME'], ['today', 'TODAY'], ['week', 'THIS WEEK'], ['weekend', 'WEEKEND'],
]

export default function FilterBar({
  filters, onChange, view, onView,
}: {
  filters: Filters
  onChange: (f: Filters) => void
  view: 'map' | 'list'
  onView: (v: 'map' | 'list') => void
}) {
  const [showHoods, setShowHoods] = useState(false)
  const typesRef = useRef<HTMLDetailsElement>(null)

  // close the TYPES popover on outside click
  useEffect(() => {
    const close = (e: MouseEvent) => {
      const d = typesRef.current
      if (d?.open && !d.contains(e.target as Node)) d.open = false
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])

  const toggleType = (c: Category) =>
    onChange({
      ...filters,
      types: filters.types.includes(c)
        ? filters.types.filter(t => t !== c)
        : [...filters.types, c],
    })

  const nearMe = () => {
    if (filters.near) return onChange({ ...filters, near: null })
    if (!navigator.geolocation) return setShowHoods(true)
    navigator.geolocation.getCurrentPosition(
      p => onChange({ ...filters, near: { lat: p.coords.latitude, lng: p.coords.longitude } }),
      () => setShowHoods(true), // geolocation denied → neighborhood picker
    )
  }

  return (
    <div className="filter-bar">
      <select
        value={filters.when}
        onChange={e => onChange({ ...filters, when: e.target.value as WhenFilter })}
        className="btn control"
        aria-label="When"
      >
        {WHEN_OPTIONS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </select>

      <details className="types-dd" ref={typesRef}>
        <summary className={`btn control ${filters.types.length ? 'chip-on' : ''}`} aria-label="Types">
          TYPES{filters.types.length > 0 && ` · ${filters.types.length}`} <span className="dd-caret">▾</span>
        </summary>
        <div className="types-panel">
          {(Object.keys(CATEGORIES) as Category[]).map(c => (
            <label key={c} className="types-option">
              <input
                type="checkbox"
                checked={filters.types.includes(c)}
                onChange={() => toggleType(c)}
              />
              <span>{CATEGORIES[c]} {c}</span>
            </label>
          ))}
          {filters.types.length > 0 && (
            <button className="types-clear" onClick={() => onChange({ ...filters, types: [] })}>
              clear all
            </button>
          )}
        </div>
      </details>

      <button className={`btn control ${filters.near ? 'chip-on' : ''}`} onClick={nearMe} aria-pressed={!!filters.near}>
        📍 NEAR ME
      </button>
      {showHoods && (
        <select
          className="btn control"
          aria-label="Neighborhood"
          defaultValue=""
          onChange={e => {
            const h = NEIGHBORHOODS.find(n => n.name === e.target.value)
            if (h) onChange({ ...filters, near: { lat: h.lat, lng: h.lng } })
            setShowHoods(false)
          }}
        >
          <option value="" disabled>pick an area…</option>
          {NEIGHBORHOODS.map(n => <option key={n.name}>{n.name}</option>)}
        </select>
      )}

      <input
        className="btn control search-input"
        placeholder="🔍 SEARCH"
        aria-label="Search"
        value={filters.search}
        onChange={e => onChange({ ...filters, search: e.target.value })}
      />

      <span className="view-toggle">
        <button className={`btn control ${view === 'map' ? 'chip-on' : ''}`} onClick={() => onView('map')} aria-pressed={view === 'map'}>MAP</button>
        <button className={`btn control ${view === 'list' ? 'chip-on' : ''}`} onClick={() => onView('list')} aria-pressed={view === 'list'}>LIST</button>
      </span>
    </div>
  )
}

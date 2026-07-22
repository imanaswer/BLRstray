'use client'
import { useState } from 'react'
import { CATEGORIES, NEIGHBORHOODS, type Category } from '@/lib/events'
import type { Filters, WhenFilter } from '@/lib/filters'

const WHEN_OPTIONS: [WhenFilter, string][] = [
  ['all', 'ALL'], ['today', 'TODAY'], ['week', 'THIS WEEK'], ['weekend', 'WEEKEND'],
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
        className="btn"
        aria-label="When"
      >
        {WHEN_OPTIONS.map(([v, label]) => <option key={v} value={v}>📆 {label}</option>)}
      </select>

      <div className="type-chips">
        {(Object.keys(CATEGORIES) as Category[]).map(c => (
          <button
            key={c}
            className={`btn chip ${filters.types.includes(c) ? 'chip-on' : ''}`}
            onClick={() => toggleType(c)}
            title={c}
            aria-label={c}
            aria-pressed={filters.types.includes(c)}
          >
            {CATEGORIES[c]}
          </button>
        ))}
      </div>

      <button className={`btn ${filters.near ? 'chip-on' : ''}`} onClick={nearMe} aria-pressed={!!filters.near}>
        📍 NEAR ME
      </button>
      {showHoods && (
        <select
          className="btn"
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
        className="btn search-input"
        placeholder="🔍 SEARCH"
        aria-label="Search"
        value={filters.search}
        onChange={e => onChange({ ...filters, search: e.target.value })}
      />

      <span className="view-toggle">
        <button className={`btn ${view === 'map' ? 'chip-on' : ''}`} onClick={() => onView('map')} aria-pressed={view === 'map'}>🗺 MAP</button>
        <button className={`btn ${view === 'list' ? 'chip-on' : ''}`} onClick={() => onView('list')} aria-pressed={view === 'list'}>☰ LIST</button>
      </span>
    </div>
  )
}

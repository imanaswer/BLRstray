'use client'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import { supabase } from '@/lib/supabase'
import { CATEGORIES, PRICE_LABELS, type Category, type PriceTier } from '@/lib/events'

const MiniMapPicker = dynamic(() => import('@/components/MiniMapPicker'), { ssr: false })

export default function PostEvent() {
  const [form, setForm] = useState({
    title: '', description: '', category: 'other' as Category,
    date: '', time: '19:00', recurring: false, weekday: 'sat',
    venue_name: '', address: '', source_url: '', price_tier: 'free' as PriceTier,
  })
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null)
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')
  const [geoMsg, setGeoMsg] = useState('')

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm(f => ({ ...f, [k]: v }))

  async function geocode() {
    setGeoMsg('looking up…')
    try {
      const q = encodeURIComponent(`${form.venue_name} ${form.address}, Bengaluru, India`)
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`,
      )
      const hits = await res.json()
      if (hits[0]) {
        setPin({ lat: +hits[0].lat, lng: +hits[0].lon })
        setGeoMsg(`found: ${hits[0].display_name.slice(0, 80)}`)
      } else {
        setGeoMsg('not found — tap the map to drop the pin yourself')
      }
    } catch {
      setGeoMsg('lookup failed — tap the map to drop the pin yourself')
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!pin) return setGeoMsg('place the pin first (find address or tap the map)')
    if (pin.lat < 12.7 || pin.lat > 13.3 || pin.lng < 77.3 || pin.lng > 77.9)
      return setGeoMsg('pin must be inside Bengaluru — tap the map to move it')
    setState('saving')
    const start_at = new Date(`${form.date}T${form.time}:00+05:30`).toISOString()
    const row = {
      title: form.title, description: form.description, category: form.category,
      start_at, recurrence: form.recurring ? `weekly-${form.weekday}` : null,
      venue_name: form.venue_name, address: form.address,
      lat: pin.lat, lng: pin.lng,
      source_url: form.source_url || null, price_tier: form.price_tier,
    }
    const { error } = await supabase.from('events').insert(row)
    if (error) return setState('error')
    fetch('/api/broadcast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: row.title, category: row.category, venue_name: row.venue_name, start_at }),
    }).catch(() => {})
    setState('done')
  }

  if (state === 'done')
    return (
      <main className="form-page">
        <h1>🐕 got it!</h1>
        <p>A human stray will sniff it over shortly. Once approved it appears on the map.</p>
      </main>
    )

  return (
    <main className="form-page">
      <h1>POST AN EVENT</h1>
      <p>Free or free-entry only. Paid events get deleted without mercy.</p>
      <form onSubmit={submit} className="post-form">
        <label>Title
          <input required minLength={3} maxLength={120} value={form.title}
            onChange={e => set('title', e.target.value)} />
        </label>
        <label>Description
          <textarea rows={3} value={form.description}
            onChange={e => set('description', e.target.value)} />
        </label>
        <div className="form-row">
          <label>Type
            <select value={form.category} onChange={e => set('category', e.target.value as Category)}>
              {(Object.keys(CATEGORIES) as Category[]).map(c => (
                <option key={c} value={c}>{CATEGORIES[c]} {c}</option>
              ))}
            </select>
          </label>
          <label>Costs
            <select value={form.price_tier} onChange={e => set('price_tier', e.target.value as PriceTier)}>
              {(Object.keys(PRICE_LABELS) as PriceTier[]).map(p => (
                <option key={p} value={p}>{PRICE_LABELS[p]}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>Date
            <input type="date" required value={form.date} min={new Date().toISOString().slice(0, 10)}
              onChange={e => set('date', e.target.value)} />
          </label>
          <label>Time
            <input type="time" required value={form.time} onChange={e => set('time', e.target.value)} />
          </label>
        </div>
        <label className="check-row">
          <input type="checkbox" checked={form.recurring}
            onChange={e => set('recurring', e.target.checked)} />
          repeats weekly
          {form.recurring && (
            <select value={form.weekday} onChange={e => set('weekday', e.target.value)}>
              {['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].map(d => (
                <option key={d} value={d}>every {d}</option>
              ))}
            </select>
          )}
        </label>
        <label>Venue
          <input required minLength={2} maxLength={120} value={form.venue_name}
            onChange={e => set('venue_name', e.target.value)} />
        </label>
        <label>Address / area
          <input value={form.address} onChange={e => set('address', e.target.value)} />
        </label>
        <div className="geo-row">
          <button type="button" className="btn" onClick={geocode}>📍 FIND ON MAP</button>
          <span className="geo-msg">{geoMsg}</span>
        </div>
        <MiniMapPicker value={pin} onChange={setPin} />
        <label>Event link (Instagram post, page…)
          <input type="url" value={form.source_url} onChange={e => set('source_url', e.target.value)} />
        </label>
        {state === 'error' && <p className="geo-msg">something broke — try again?</p>}
        <button className="btn btn-accent" disabled={state === 'saving'}>
          {state === 'saving' ? 'SENDING…' : 'SUBMIT FOR REVIEW'}
        </button>
      </form>
    </main>
  )
}

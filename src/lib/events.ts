import { supabase } from './supabase'

export const CATEGORIES = {
  music: '🎵', comedy: '😂', art: '🎨', market: '🛒', books: '📚', wellness: '🧘',
  food: '🍽️', film: '🎬', party: '🎉', workshop: '✂️', tech: '🔧', other: '📅',
} as const
export type Category = keyof typeof CATEGORIES

export type PriceTier = 'free' | 'free_entry' | 'rsvp'
export const PRICE_LABELS: Record<PriceTier, string> = {
  free: '₹0', free_entry: 'FREE ENTRY', rsvp: 'RSVP NEEDED',
}

export interface StrayEvent {
  id: string
  title: string
  description: string
  category: Category
  start_at: string
  end_at: string | null
  recurrence: string | null
  venue_name: string
  address: string
  lat: number
  lng: number
  source_url: string | null
  price_tier: PriceTier
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export const NEIGHBORHOODS = [
  { name: 'Indiranagar', lat: 12.9784, lng: 77.6408 },
  { name: 'Koramangala', lat: 12.9352, lng: 77.6245 },
  { name: 'HSR Layout', lat: 12.9121, lng: 77.6446 },
  { name: 'Jayanagar', lat: 12.925, lng: 77.5938 },
  { name: 'Malleshwaram', lat: 13.0031, lng: 77.5643 },
  { name: 'Whitefield', lat: 12.9698, lng: 77.7499 },
  { name: 'Church Street / MG Rd', lat: 12.9755, lng: 77.6068 },
]

export async function fetchApprovedEvents(): Promise<StrayEvent[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('status', 'approved')
    .order('start_at')
  if (error) throw new Error(error.message)
  return (data ?? []) as StrayEvent[]
}

const fmtGcal = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')

export function gcalUrl(e: StrayEvent, occ?: Date | null): string {
  const origStart = new Date(e.start_at)
  const duration = e.end_at ? new Date(e.end_at).getTime() - origStart.getTime() : 2 * 3600e3
  const start = occ ?? origStart
  const end = new Date(start.getTime() + duration)
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${fmtGcal(start)}/${fmtGcal(end)}`,
    details: e.description + (e.source_url ? `\n${e.source_url}` : ''),
    location: [e.venue_name, e.address].filter(Boolean).join(', '),
  })
  if (e.recurrence) p.set('recur', 'RRULE:FREQ=WEEKLY')
  return `https://www.google.com/calendar/render?${p}`
}

export const mapsUrl = (e: StrayEvent) => `https://www.google.com/maps?q=${e.lat},${e.lng}`

export const waShareUrl = (e: StrayEvent) =>
  `https://wa.me/?text=${encodeURIComponent(
    `${CATEGORIES[e.category]} ${e.title} — ${e.venue_name}. ${PRICE_LABELS[e.price_tier]} event via BLR Strays 🐕`,
  )}`

'use client'
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { CATEGORIES, type StrayEvent } from '@/lib/events'

const BLR_CENTER: [number, number] = [12.9716, 77.5946]

export default function MapView({
  events,
  onSelect,
}: {
  events: StrayEvent[]
  onSelect: (group: StrayEvent[]) => void
}) {
  const divRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!divRef.current || mapRef.current) return
    const map = L.map(divRef.current).setView(BLR_CENTER, 12)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
      maxZoom: 19,
    }).addTo(map)
    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    layer.clearLayers()
    // ponytail: same-venue grouping via rounded coords, real clustering lib if pins overlap badly
    const groups = new Map<string, StrayEvent[]>()
    for (const e of events) {
      const key = `${e.lat.toFixed(4)},${e.lng.toFixed(4)}`
      groups.set(key, [...(groups.get(key) ?? []), e])
    }
    for (const group of groups.values()) {
      const { lat, lng, category } = group[0]
      const icon = L.divIcon({
        className: '',
        html: `<div class="pin">${CATEGORIES[category]}${
          group.length > 1 ? `<span class="pin-count">${group.length}</span>` : ''
        }</div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      })
      L.marker([lat, lng], { icon }).on('click', () => onSelect(group)).addTo(layer)
    }
  }, [events, onSelect])

  return <div ref={divRef} className="map-root" />
}

'use client'
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function MiniMapPicker({
  value,
  onChange,
}: {
  value: { lat: number; lng: number } | null
  onChange: (p: { lat: number; lng: number }) => void
}) {
  const divRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)

  useEffect(() => {
    if (!divRef.current || mapRef.current) return
    const map = L.map(divRef.current).setView([12.9716, 77.5946], 12)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
    }).addTo(map)
    map.on('click', e => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }))
    mapRef.current = map
    return () => { map.remove(); mapRef.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !value) return
    const icon = L.divIcon({
      className: '',
      html: '<div class="pin pin-mini">📍</div>',
      iconSize: [28, 28],
      iconAnchor: [14, 28],
    })
    if (!markerRef.current) markerRef.current = L.marker([value.lat, value.lng], { icon }).addTo(map)
    else markerRef.current.setLatLng([value.lat, value.lng])
    map.panTo([value.lat, value.lng])
  }, [value])

  return <div ref={divRef} className="mini-map" />
}

import L from 'leaflet'
import { setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import '@maplibre/maplibre-gl-leaflet'

// Basemap: OpenFreeMap vector tiles (no API key, no usage cap) drawn by MapLibre
// under Leaflet, recoloured to the paper/ink palette from DESIGN.md. If the style
// can't load or WebGL isn't available we fall back to OSM raster tiles, which the
// .paper-tiles class in globals.css desaturates onto the paper surface.
// bundlers break MapLibre's own worker lookup, so package.json's postinstall copies
// the worker into public/ and we point at it explicitly
setWorkerUrl('/maplibre-gl-worker.mjs')

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'
const RASTER_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
const ATTRIBUTION = `<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> ${OSM}`

const PAPER = '#f4efe6'
const INK = '#181614'

type Layer = { id: string; type: string; paint?: Record<string, unknown>; layout?: Record<string, unknown> }

// first matching rule wins; each returns paint overrides for that layer
const RULES: [RegExp, Record<string, unknown>][] = [
  [/^background$/, { 'background-color': PAPER }],
  [/^(park|landcover_wood)$/, { 'fill-color': '#dde4c6' }],
  [/^water$/, { 'fill-color': '#b9d2d4' }],
  [/^waterway$/, { 'line-color': '#b9d2d4' }],
  [/^landuse_residential$/, { 'fill-color': '#efe8da' }],
  [/^building$/, { 'fill-color': '#e7decd', 'fill-outline-color': '#d5cab5' }],
  [/^aeroway-area$/, { 'fill-color': '#ebe3d3' }],
  [/^aeroway/, { 'line-color': '#dcd2bf' }],
  [/_casing$/, { 'line-color': '#c9bda6' }],
  [/^highway_motorway.*inner$|^tunnel_motorway_inner$/, { 'line-color': '#f3dcb6' }],
  [/^highway_major_inner$/, { 'line-color': '#fffbf2' }],
  [/^highway_(minor|path)$/, { 'line-color': '#fffaf0' }],
  [/_subtle$/, { 'line-color': '#d9cfbb' }],
  [/^railway.*dashline$/, { 'line-color': PAPER }],
  [/^railway/, { 'line-color': '#b5a992' }],
  [/^boundary/, { 'line-color': '#a99e8a' }],
  [/^water.*label$/, { 'text-color': '#3d6a70', 'text-halo-color': PAPER }],
  [/^highway-name/, { 'text-color': '#5e564b', 'text-halo-color': PAPER, 'text-halo-width': 1.2 }],
  [/^(label_|airport)/, { 'text-color': INK, 'text-halo-color': PAPER, 'text-halo-width': 1.4, 'text-halo-blur': 0 }],
]

function paperStyle(style: { layers: Layer[] }) {
  for (const layer of style.layers) {
    const rule = RULES.find(([re]) => re.test(layer.id))
    if (rule) layer.paint = { ...layer.paint, ...rule[1] }
  }
  return style
}

function addRaster(map: L.Map) {
  L.tileLayer(RASTER_URL, { attribution: OSM, maxZoom: 19, className: 'paper-tiles' }).addTo(map)
}

export function addBasemap(map: L.Map) {
  let alive = true
  map.on('unload', () => { alive = false })
  fetch(STYLE_URL)
    .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then(style => {
      if (!alive) return
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(L as any).maplibreGL({ style: paperStyle(style), attribution: ATTRIBUTION, interactive: false }).addTo(map)
    })
    .catch(() => { if (alive) addRaster(map) })
}

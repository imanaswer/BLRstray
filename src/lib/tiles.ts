// CARTO's basemaps started requiring an API key (every tile became an
// "API KEY REQUIRED" placeholder). OSM's standard tiles need no key; the
// .paper-tiles class in globals.css desaturates them onto the paper surface.
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_OPTIONS = {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxZoom: 19,
  className: 'paper-tiles',
}

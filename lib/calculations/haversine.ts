// lib/calculations/haversine.ts
// Great-circle distance between two lat/lng points.
// Used for all distance calculations in the PoC.
// NOTE: This is point-to-point distance, not road distance.
// It will underestimate ground travel distances. This is clearly labelled in the UI.

const EARTH_RADIUS_KM = 6371

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180

  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)

  const sinDLat = Math.sin(dLat / 2)
  const sinDLng = Math.sin(dLng / 2)

  const aVal =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng

  const c = 2 * Math.atan2(Math.sqrt(aVal), Math.sqrt(1 - aVal))

  return Math.round(EARTH_RADIUS_KM * c * 10) / 10 // round to 1 decimal
}

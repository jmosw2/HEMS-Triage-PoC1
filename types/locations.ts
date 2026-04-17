// types/locations.ts
// Hospital, aircraft base, and named location schemas

export type HospitalCapability =
  | 'level1_trauma'
  | 'level2_trauma'
  | 'pci'
  | 'thrombectomy'
  | 'neurosurgery'
  | 'icu'
  | 'paediatric_major'
  | 'burns'

export interface Hospital {
  id: string
  name: string
  shortName: string
  capabilities: HospitalCapability[]
  coords: { lat: number; lng: number }
}

export interface AircraftBase {
  id: string
  name: string
  coords: { lat: number; lng: number }
  aircraftAvailable: boolean
  isRepositioned: boolean
  repositionedCoords?: { lat: number; lng: number }
}

// Named scene locations for the dropdown (mock data)
export interface NamedLocation {
  id: string
  name: string
  coords: { lat: number; lng: number }
  description?: string
}

// lib/mock-data/aircraft.ts
// Fictitious aircraft bases. DEMO DATA only.

import { AircraftBase, NamedLocation } from '@/types/locations'

export const mockAircraftBases: AircraftBase[] = [
  {
    id: 'base_metro',
    name: 'Metro HEMS Base',
    coords: { lat: -37.780, lng: 144.900 },
    aircraftAvailable: true,
    isRepositioned: false,
  },
  {
    id: 'base_north',
    name: 'Northern Base',
    coords: { lat: -37.580, lng: 145.100 },
    aircraftAvailable: true,
    isRepositioned: false,
  },
  {
    id: 'repositioned_scene_area',
    name: 'Repositioned (near scene area)',
    coords: { lat: -37.500, lng: 145.150 },
    aircraftAvailable: true,
    isRepositioned: true,
  },
]

// Named scene locations for the dropdown selector
export const mockSceneLocations: NamedLocation[] = [
  {
    id: 'rural_highway',
    name: 'Rural highway — 80 km from MTC',
    description: 'High-speed rural road, ~80 km from metro trauma centre',
    coords: { lat: -37.350, lng: 145.300 },
  },
  {
    id: 'suburban_street',
    name: 'Suburban street — 15 km from MTC',
    description: 'Inner suburban, close to metro hospital corridor',
    coords: { lat: -37.860, lng: 145.050 },
  },
  {
    id: 'semi_rural_north',
    name: 'Semi-rural — 40 km north',
    description: 'Semi-rural area north of the city',
    coords: { lat: -37.480, lng: 145.080 },
  },
  {
    id: 'remote_mountain',
    name: 'Remote mountain road — 110 km NE',
    description: 'Remote alpine area, difficult ground access',
    coords: { lat: -37.200, lng: 145.500 },
  },
  {
    id: 'city_centre',
    name: 'City centre — 3 km from MTC',
    description: 'Urban core, very close to major hospital',
    coords: { lat: -37.815, lng: 144.965 },
  },
]

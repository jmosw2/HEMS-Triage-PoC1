// lib/mock-data/hospitals.ts
// Fictitious hospitals with capability tags.
// Coordinates are representative of a large metropolitan region with surrounding rural areas.
// These are DEMO DATA — not real hospital locations or capabilities.

import { Hospital } from '@/types/locations'

export const mockHospitals: Hospital[] = [
  {
    id: 'major_trauma_centre',
    name: 'Metropolitan Major Trauma Centre',
    shortName: 'MTC',
    capabilities: ['level1_trauma', 'neurosurgery', 'thrombectomy', 'pci', 'icu', 'paediatric_major'],
    coords: { lat: -37.810, lng: 144.960 }, // city centre (fictional)
  },
  {
    id: 'cardiac_centre',
    name: 'St Andrews Cardiac & Vascular Centre',
    shortName: 'Cardiac',
    capabilities: ['pci', 'icu', 'level2_trauma'],
    coords: { lat: -37.830, lng: 145.010 },
  },
  {
    id: 'regional_level2',
    name: 'Northgate Regional Hospital',
    shortName: 'Northgate',
    capabilities: ['level2_trauma', 'icu'],
    coords: { lat: -37.650, lng: 145.050 }, // ~25 km north
  },
  {
    id: 'rural_base',
    name: 'Riverton District Hospital',
    shortName: 'Riverton',
    capabilities: ['level2_trauma'],
    coords: { lat: -37.450, lng: 145.200 }, // ~60 km north-east
  },
  {
    id: 'thrombectomy_centre',
    name: 'Eastern Neuroscience Hospital',
    shortName: 'ENH',
    capabilities: ['thrombectomy', 'neurosurgery', 'icu', 'level2_trauma'],
    coords: { lat: -37.820, lng: 145.070 },
  },
]

export const capabilityLabels: Record<string, string> = {
  level1_trauma: 'Level 1 Trauma',
  level2_trauma: 'Level 2 Trauma',
  pci: 'PCI / Cath lab',
  thrombectomy: 'Thrombectomy',
  neurosurgery: 'Neurosurgery',
  icu: 'ICU',
  paediatric_major: 'Paediatric Major',
  burns: 'Burns',
}

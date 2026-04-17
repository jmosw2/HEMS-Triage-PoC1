// lib/calculations/ground.ts
// Ground transport pathway time calculation.
//
// Formula:
//   time_to_hospital_ground = extrication_time + packaging_time + drive_time
//   drive_time = (distance_km / ground_speed_kmh) * 60 * ls_modifier
//
// All values in minutes. All inputs explicit — no hidden constants.

import { Assumptions } from '@/config/assumptions'
import { ClinicalFlags } from '@/types/case'
import { TimeBreakdown, TimeComponent } from '@/types/calculations'
import { haversineKm } from './haversine'

export interface GroundPathwayInput {
  sceneCoords: { lat: number; lng: number }
  hospitalCoords: { lat: number; lng: number }
  flags: ClinicalFlags
  useLightsSirens: boolean
  assumptions: Assumptions
}

export interface GroundPathwayResult {
  breakdown: TimeBreakdown
  distanceKm: number
}

export function calculateGroundPathway(input: GroundPathwayInput): GroundPathwayResult {
  const { sceneCoords, hospitalCoords, flags, useLightsSirens, assumptions } = input

  const distanceKm = haversineKm(sceneCoords, hospitalCoords)

  const components: TimeComponent[] = []

  // Extrication time (only if flag is set)
  let extricationMin = 0
  if (flags.extricationRequired) {
    extricationMin = assumptions.extricationTimeMin
    components.push({
      name: 'Extrication',
      valueMin: extricationMin,
      isDefault: true,
      formula: `default extrication time = ${assumptions.extricationTimeMin} min`,
    })
  }

  // Packaging time
  const packagingMin = assumptions.packagingTimeMin
  components.push({
    name: 'Packaging',
    valueMin: packagingMin,
    isDefault: true,
    formula: `default packaging time = ${assumptions.packagingTimeMin} min`,
  })

  // Drive time
  const lsModifier = useLightsSirens ? assumptions.lightsSirensModifier : 1.0
  const driveMin =
    (distanceKm / assumptions.groundSpeedKmh) * 60 * lsModifier

  const roundedDrive = Math.round(driveMin * 10) / 10
  components.push({
    name: `Drive time${useLightsSirens ? ' (L&S)' : ''}`,
    valueMin: roundedDrive,
    isDefault: false,
    formula: `(${distanceKm} km ÷ ${assumptions.groundSpeedKmh} km/h) × 60${
      useLightsSirens ? ` × ${assumptions.lightsSirensModifier} (L&S)` : ''
    } = ${roundedDrive} min`,
  })

  const totalMin =
    Math.round((extricationMin + packagingMin + driveMin) * 10) / 10

  const breakdown: TimeBreakdown = {
    components,
    totalMin,
    formula: `extrication_time (${extricationMin}) + packaging_time (${packagingMin}) + drive_time (${roundedDrive}) = ${totalMin} min`,
  }

  return { breakdown, distanceKm }
}

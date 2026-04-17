// lib/calculations/hems.ts
// HEMS pathway time calculations.
//
// Formulas:
//   flight_time_A = (aircraft_to_scene_km / helicopter_speed_kmh) * 60
//   flight_time_B = (scene_to_hospital_km / helicopter_speed_kmh) * 60
//
//   time_to_critical_care_skill = reflex_time + flight_time_A
//   time_to_hospital_hems = reflex_time + flight_time_A + scene_time + flight_time_B + destination_delay
//
// All values in minutes.

import { Assumptions } from '@/config/assumptions'
import { AircraftBase } from '@/types/locations'
import { TimeBreakdown, TimeComponent, SkillAdvanceResult } from '@/types/calculations'
import { haversineKm } from './haversine'

export interface HemsPathwayInput {
  sceneCoords: { lat: number; lng: number }
  hospitalCoords: { lat: number; lng: number }
  aircraftBase: AircraftBase
  assumptions: Assumptions
}

export interface HemsPathwayResult {
  breakdown: TimeBreakdown
  skillArrivalBreakdown: TimeBreakdown
  distanceAircraftToSceneKm: number
  distanceSceneToHospitalKm: number
}

function flightTimeMin(distanceKm: number, speedKmh: number): number {
  return Math.round(((distanceKm / speedKmh) * 60) * 10) / 10
}

export function calculateHemsPathway(input: HemsPathwayInput): HemsPathwayResult {
  const { sceneCoords, hospitalCoords, aircraftBase, assumptions } = input

  // Use repositioned coords if aircraft is not at base
  const aircraftCoords = aircraftBase.isRepositioned && aircraftBase.repositionedCoords
    ? aircraftBase.repositionedCoords
    : aircraftBase.coords

  const distanceAircraftToSceneKm = haversineKm(aircraftCoords, sceneCoords)
  const distanceSceneToHospitalKm = haversineKm(sceneCoords, hospitalCoords)

  // Reflex time
  const reflexMin = aircraftBase.isRepositioned
    ? assumptions.hemsReflexRepositionedTimeMin
    : assumptions.hemsReflexTimeMin

  // Flight A: aircraft to scene
  const flightAMin = flightTimeMin(distanceAircraftToSceneKm, assumptions.helicopterSpeedKmh)

  // Scene time
  const sceneMin = assumptions.hemsSceneTimeMin

  // Flight B: scene to hospital
  const flightBMin = flightTimeMin(distanceSceneToHospitalKm, assumptions.helicopterSpeedKmh)

  // Destination delay
  const destDelayMin = assumptions.hemsDestinationDelayMin

  // ── Hospital pathway breakdown ────────────────────────────────────────────
  const hospitalComponents: TimeComponent[] = [
    {
      name: aircraftBase.isRepositioned ? 'Reflex time (repositioned)' : 'Reflex time (at base)',
      valueMin: reflexMin,
      isDefault: true,
      formula: aircraftBase.isRepositioned
        ? `repositioned reflex time = ${reflexMin} min`
        : `base reflex time = ${reflexMin} min`,
    },
    {
      name: 'Flight to scene',
      valueMin: flightAMin,
      isDefault: false,
      formula: `(${distanceAircraftToSceneKm} km ÷ ${assumptions.helicopterSpeedKmh} km/h) × 60 = ${flightAMin} min`,
    },
    {
      name: 'Scene time',
      valueMin: sceneMin,
      isDefault: true,
      formula: `default HEMS scene time = ${sceneMin} min`,
    },
    {
      name: 'Flight to hospital',
      valueMin: flightBMin,
      isDefault: false,
      formula: `(${distanceSceneToHospitalKm} km ÷ ${assumptions.helicopterSpeedKmh} km/h) × 60 = ${flightBMin} min`,
    },
    {
      name: 'Destination delay',
      valueMin: destDelayMin,
      isDefault: true,
      formula: `default destination delay = ${destDelayMin} min`,
    },
  ]

  const hospitalTotalMin = Math.round(
    (reflexMin + flightAMin + sceneMin + flightBMin + destDelayMin) * 10
  ) / 10

  const hospitalBreakdown: TimeBreakdown = {
    components: hospitalComponents,
    totalMin: hospitalTotalMin,
    formula: `reflex (${reflexMin}) + flight_A (${flightAMin}) + scene (${sceneMin}) + flight_B (${flightBMin}) + dest_delay (${destDelayMin}) = ${hospitalTotalMin} min`,
  }

  // ── Skill arrival breakdown ───────────────────────────────────────────────
  // time_to_critical_care_skill = reflex_time + flight_time_A
  const skillArrivalMin = Math.round((reflexMin + flightAMin) * 10) / 10

  const skillComponents: TimeComponent[] = [
    {
      name: aircraftBase.isRepositioned ? 'Reflex time (repositioned)' : 'Reflex time (at base)',
      valueMin: reflexMin,
      isDefault: true,
      formula: `reflex time = ${reflexMin} min`,
    },
    {
      name: 'Flight to scene',
      valueMin: flightAMin,
      isDefault: false,
      formula: `(${distanceAircraftToSceneKm} km ÷ ${assumptions.helicopterSpeedKmh} km/h) × 60 = ${flightAMin} min`,
    },
  ]

  const skillBreakdown: TimeBreakdown = {
    components: skillComponents,
    totalMin: skillArrivalMin,
    formula: `reflex (${reflexMin}) + flight_A (${flightAMin}) = ${skillArrivalMin} min`,
  }

  return {
    breakdown: hospitalBreakdown,
    skillArrivalBreakdown: skillBreakdown,
    distanceAircraftToSceneKm,
    distanceSceneToHospitalKm,
  }
}

export function calculateSkillAdvance(
  hemsSkillArrivalMin: number,
  hemsSkillBreakdown: TimeBreakdown,
  groundCriticalCareResponseMin: number | null
): SkillAdvanceResult {
  return {
    hemsSkillArrivalMin,
    groundSkillArrivalMin: groundCriticalCareResponseMin,
    advanceMin:
      groundCriticalCareResponseMin !== null
        ? Math.round((groundCriticalCareResponseMin - hemsSkillArrivalMin) * 10) / 10
        : null,
    hemsBreakdown: hemsSkillBreakdown,
  }
}

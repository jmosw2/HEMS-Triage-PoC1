// lib/calculations/comparison.ts
// Orchestrates the full ground vs HEMS comparison across all candidate hospitals.
// Returns a ComparisonResult with all pathways, time savings, and defaults used.

import { CaseInput } from '@/types/case'
import { Hospital, AircraftBase } from '@/types/locations'
import { ComparisonResult, PathwayResult } from '@/types/calculations'
import { Assumptions } from '@/config/assumptions'
import { calculateGroundPathway } from './ground'
import { calculateHemsPathway, calculateSkillAdvance } from './hems'

export function runComparison(
  caseInput: CaseInput,
  hospitals: Hospital[],
  aircraftBase: AircraftBase,
  assumptions: Assumptions
): ComparisonResult {
  const defaultsUsed: string[] = []
  const distancesKm: ComparisonResult['distancesKm'] = {
    aircraftToScene: 0,
    sceneToHospitalMap: {},
  }

  const groundResults: PathwayResult[] = []
  const hemsResults: PathwayResult[] = []
  let hemsSkillArrivalMin = 0
  let hemsSkillBreakdown = null as any

  for (const hospital of hospitals) {
    // ── Ground pathway ──────────────────────────────────────────────────────
    const groundCalc = calculateGroundPathway({
      sceneCoords: caseInput.location.sceneCoords,
      hospitalCoords: hospital.coords,
      flags: caseInput.flags,
      useLightsSirens: true,
      assumptions,
    })

    distancesKm.sceneToHospitalMap[hospital.id] = groundCalc.distanceKm

    if (caseInput.flags.extricationRequired) {
      defaultsUsed.push(`Extrication time defaulted to ${assumptions.extricationTimeMin} min`)
    }
    defaultsUsed.push(`Packaging time defaulted to ${assumptions.packagingTimeMin} min`)

    groundResults.push({
      pathwayId: `ground_${hospital.id}`,
      label: `Ground → ${hospital.shortName}`,
      transport: 'ground',
      breakdown: groundCalc.breakdown,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      hospitalCapabilities: hospital.capabilities,
      feasible: true,
    })

    // ── HEMS pathway ────────────────────────────────────────────────────────
    const hemsCalc = calculateHemsPathway({
      sceneCoords: caseInput.location.sceneCoords,
      hospitalCoords: hospital.coords,
      aircraftBase,
      assumptions,
    })

    // Record aircraft-to-scene distance (same for all hospitals)
    distancesKm.aircraftToScene = hemsCalc.distanceAircraftToSceneKm

    // Save skill arrival info from first hospital calc (aircraft → scene is constant)
    hemsSkillArrivalMin = hemsCalc.skillArrivalBreakdown.totalMin
    hemsSkillBreakdown = hemsCalc.skillArrivalBreakdown

    defaultsUsed.push(`HEMS reflex time defaulted to ${aircraftBase.isRepositioned ? assumptions.hemsReflexRepositionedTimeMin : assumptions.hemsReflexTimeMin} min`)
    defaultsUsed.push(`HEMS scene time defaulted to ${assumptions.hemsSceneTimeMin} min`)
    defaultsUsed.push(`HEMS destination delay defaulted to ${assumptions.hemsDestinationDelayMin} min`)

    hemsResults.push({
      pathwayId: `hems_${hospital.id}`,
      label: `HEMS → ${hospital.shortName}`,
      transport: 'hems',
      breakdown: hemsCalc.breakdown,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      hospitalCapabilities: hospital.capabilities,
      feasible: aircraftBase.aircraftAvailable,
      infeasibilityReason: aircraftBase.aircraftAvailable ? undefined : 'Aircraft not available',
    })
  }

  // ── Skill advance ─────────────────────────────────────────────────────────
  // If MICA is already on scene, skill advance is 0 or not applicable
  const groundCCNeeded = caseInput.resources.highestSkillOnScene !== 'mica_critical_care'
  const groundCCResponseMin = groundCCNeeded ? assumptions.groundCriticalCareResponseMin : null

  if (groundCCNeeded) {
    defaultsUsed.push(`Ground CC response time defaulted to ${assumptions.groundCriticalCareResponseMin} min`)
  }

  const skillAdvance = calculateSkillAdvance(
    hemsSkillArrivalMin,
    hemsSkillBreakdown,
    groundCCResponseMin
  )

  // ── Time savings ──────────────────────────────────────────────────────────
  const timeSavings: ComparisonResult['timeSavings'] = []

  for (const hemsR of hemsResults) {
    const groundCounterpart = groundResults.find(
      (g) => g.hospitalId === hemsR.hospitalId
    )
    if (groundCounterpart) {
      timeSavings.push({
        groundPathwayId: groundCounterpart.pathwayId,
        hemsPathwayId: hemsR.pathwayId,
        groundTotalMin: groundCounterpart.breakdown.totalMin,
        hemsTotalMin: hemsR.breakdown.totalMin,
        savingMin:
          Math.round(
            (groundCounterpart.breakdown.totalMin - hemsR.breakdown.totalMin) * 10
          ) / 10,
      })
    }
  }

  // Deduplicate defaults
  const uniqueDefaults = [...new Set(defaultsUsed)]

  return {
    ground: groundResults,
    hems: hemsResults,
    skillAdvance,
    timeSavings,
    defaultsUsed: uniqueDefaults,
    distancesKm,
  }
}

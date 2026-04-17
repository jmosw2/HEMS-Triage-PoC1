// lib/recommendation/logisticBenefit.ts
// Step 2: Assess logistic benefit of HEMS from the comparison result.
// Looks at time savings, skill advance, destination advantage, and access.
// All thresholds are explicit and inspectable.

import { CaseInput } from '@/types/case'
import { ComparisonResult } from '@/types/calculations'
import { Hospital } from '@/types/locations'
import { LogisticBenefitAssessment, BenefitMechanism } from '@/types/recommendation'

// ── Thresholds (these are explicit and intentionally visible) ─────────────
const STRONG_TIME_SAVING_MIN = 20    // minutes — HEMS saves > 20 min → strong
const MODERATE_TIME_SAVING_MIN = 10  // minutes — HEMS saves 10–20 min → moderate
const SKILL_ADVANCE_THRESHOLD_MIN = 15  // minutes — skill > 15 min earlier → material

export function assessLogisticBenefit(
  caseInput: CaseInput,
  comparison: ComparisonResult,
  hospitals: Hospital[]
): LogisticBenefitAssessment {
  const drivers: string[] = []
  const mechanisms: BenefitMechanism[] = []

  // ── Best time saving ──────────────────────────────────────────────────────
  const savings = comparison.timeSavings.filter((s) => s.savingMin > 0)
  const bestSaving = savings.length > 0
    ? savings.reduce((best, s) => (s.savingMin > best.savingMin ? s : best))
    : null

  const bestTimeSavingMin = bestSaving?.savingMin ?? null

  if (bestSaving) {
    const hemsR = comparison.hems.find((h) => h.pathwayId === bestSaving.hemsPathwayId)
    const groundR = comparison.ground.find((g) => g.pathwayId === bestSaving.groundPathwayId)
    if (hemsR && groundR) {
      drivers.push(
        `HEMS saves ${bestSaving.savingMin} min to ${hemsR.hospitalName} compared with ground (${groundR.breakdown.totalMin} min ground vs ${hemsR.breakdown.totalMin} min HEMS)`
      )
      mechanisms.push('destination')
    }
  } else {
    const slowest = comparison.timeSavings.length > 0
      ? comparison.timeSavings.reduce((worst, s) => (s.savingMin < worst.savingMin ? s : worst))
      : null

    if (slowest && slowest.savingMin <= 0) {
      const hemsR = comparison.hems.find((h) => h.pathwayId === slowest.hemsPathwayId)
      if (hemsR) {
        drivers.push(
          `HEMS is ${Math.abs(slowest.savingMin)} min slower than ground to ${hemsR.hospitalName} — no transport time advantage`
        )
      }
    }
  }

  // ── Skill advance ─────────────────────────────────────────────────────────
  // Skill advance only counts as a logistic benefit if critical care need is NOT
  // already met. If current resources are reported as meeting patient needs, bringing
  // additional CC skill does not materially change the pathway.
  const skillAdvanceMin = comparison.skillAdvance.advanceMin
  const needsAlreadyMet = caseInput.resources.currentNeedsMet === true
  const ccAlreadyOnScene = caseInput.resources.highestSkillOnScene === 'mica_critical_care'
  const skillAdvanceMaterial = !needsAlreadyMet && !ccAlreadyOnScene

  if (skillAdvanceMin !== null && skillAdvanceMin >= SKILL_ADVANCE_THRESHOLD_MIN && skillAdvanceMaterial) {
    drivers.push(
      `HEMS critical care skill arrives ${skillAdvanceMin} min before next available ground CC resource`
    )
    mechanisms.push('skill_to_scene')
  } else if (skillAdvanceMin !== null && skillAdvanceMin > 0 && skillAdvanceMaterial) {
    drivers.push(
      `HEMS skill arrives ${skillAdvanceMin} min before ground CC — marginal advance`
    )
  } else if (ccAlreadyOnScene) {
    drivers.push(
      `Critical care already on scene (MICA) — HEMS does not advance skill availability`
    )
  } else if (needsAlreadyMet && skillAdvanceMin !== null) {
    drivers.push(
      `Current on-scene resources reported as meeting patient needs — skill advance (${skillAdvanceMin} min) does not materially change pathway`
    )
  }

  // ── Destination advantage ─────────────────────────────────────────────────
  // Two distinct cases are assessed:
  //
  // 1. DIRECT PATHWAY ADVANTAGE: HEMS flies directly to the required capability
  //    hospital faster than ground can drive there.
  //
  // 2. BYPASS ADVANTAGE: Ground would likely stop at the nearest hospital
  //    (which lacks the required capability), requiring a secondary transfer.
  //    HEMS flies directly to the right hospital, avoiding that delay.
  //    This is the dominant HEMS benefit mechanism for stroke and STEMI cases
  //    where the nearest hospital is not the appropriate destination.
  //
  // The bypass advantage is flagged when:
  //   - A condition requires a specific capability (thrombectomy, PCI)
  //   - The fastest ground hospital in the comparison does NOT have that capability
  //   - HEMS can reach a hospital that DOES have it
  //
  // Note: secondary transfer time is not calculated in this PoC (it would require
  // modelling the receiving hospital's call-back and retrieval pathway). The
  // bypass advantage is flagged qualitatively and the time saving is left
  // as an explicit uncertainty.

  let hasDestinationAdvantage = false

  function assessCapabilityPathway(
    requiredCapability: string,
    conditionLabel: string,
    directTimeSavingThreshold: number
  ) {
    const capableHospitals = hospitals.filter((h) =>
      h.capabilities.includes(requiredCapability as any)
    )
    if (capableHospitals.length === 0) return

    const hemsToCapable = comparison.hems.find((h) =>
      capableHospitals.some((ch) => ch.id === h.hospitalId)
    )
    const groundToCapable = comparison.ground.find((g) =>
      capableHospitals.some((ch) => ch.id === g.hospitalId)
    )

    if (hemsToCapable && groundToCapable) {
      const directSaving = groundToCapable.breakdown.totalMin - hemsToCapable.breakdown.totalMin

      if (directSaving > 0) {
        // Case 1: HEMS is directly faster to the capability hospital
        hasDestinationAdvantage = true
        drivers.push(
          `HEMS reaches ${conditionLabel} centre ${directSaving.toFixed(0)} min faster than ground direct (${groundToCapable.breakdown.totalMin} min ground vs ${hemsToCapable.breakdown.totalMin} min HEMS)`
        )
        if (!mechanisms.includes('destination')) mechanisms.push('destination')
      } else {
        // Case 2: Check for bypass advantage — is the fastest ground option missing the capability?
        const fastestGroundResult = comparison.ground.reduce((fastest, g) =>
          g.breakdown.totalMin < fastest.breakdown.totalMin ? g : fastest
        )
        const fastestGroundHospital = hospitals.find((h) => h.id === fastestGroundResult.hospitalId)
        const fastestGroundHasCapability = fastestGroundHospital?.capabilities.includes(requiredCapability as any)

        if (!fastestGroundHasCapability) {
          // Ground's fastest option lacks required capability — bypass scenario
          hasDestinationAdvantage = true
          drivers.push(
            `Bypass advantage: nearest/fastest ground hospital (${fastestGroundHospital?.shortName ?? 'unknown'}, ${fastestGroundResult.breakdown.totalMin} min) lacks ${conditionLabel} capability. HEMS can fly directly to ${hemsToCapable.hospitalName} (${hemsToCapable.breakdown.totalMin} min), avoiding secondary transfer delay`
          )
          if (!mechanisms.includes('destination')) mechanisms.push('destination')
        } else if (directSaving < -directTimeSavingThreshold) {
          // Ground is significantly faster even to the right hospital — note it
          drivers.push(
            `Ground reaches ${conditionLabel} centre ${Math.abs(directSaving).toFixed(0)} min faster than HEMS — no direct transport advantage`
          )
        }
      }
    }
  }

  if (caseInput.flags.suspectedStrokeThrombectomy) {
    assessCapabilityPathway('thrombectomy', 'thrombectomy', 5)
  }

  if (caseInput.flags.suspectedSTEMI) {
    assessCapabilityPathway('pci', 'PCI', 5)
  }

  if (caseInput.flags.majorTrauma) {
    assessCapabilityPathway('level1_trauma', 'Level 1 trauma', 5)
  }

  // ── Access advantage ──────────────────────────────────────────────────────
  let hasAccessAdvantage = false

  if (caseInput.flags.remoteOrDifficultAccess) {
    hasAccessAdvantage = true
    drivers.push('Difficult access or remote location — HEMS bypasses ground access constraints')
    if (!mechanisms.includes('access')) mechanisms.push('access')
  }

  // ── Determine level ───────────────────────────────────────────────────────
  let level: LogisticBenefitAssessment['level']

  const timeSavingForLevel = bestTimeSavingMin ?? 0

  if (
    timeSavingForLevel >= STRONG_TIME_SAVING_MIN ||
    (skillAdvanceMaterial && skillAdvanceMin !== null && skillAdvanceMin >= SKILL_ADVANCE_THRESHOLD_MIN && timeSavingForLevel >= MODERATE_TIME_SAVING_MIN) ||
    (hasAccessAdvantage && timeSavingForLevel > 0) ||
    // Bypass to definitive care + any transport time saving is strong benefit
    (hasDestinationAdvantage && timeSavingForLevel >= MODERATE_TIME_SAVING_MIN)
  ) {
    level = 'strong'
  } else if (
    timeSavingForLevel >= MODERATE_TIME_SAVING_MIN ||
    hasDestinationAdvantage ||
    (skillAdvanceMaterial && skillAdvanceMin !== null && skillAdvanceMin >= SKILL_ADVANCE_THRESHOLD_MIN)
  ) {
    level = 'moderate'
  } else if (timeSavingForLevel > 0 || (skillAdvanceMaterial && skillAdvanceMin !== null && skillAdvanceMin > 0)) {
    level = 'marginal'
  } else {
    level = 'none'
  }

  return {
    level,
    drivers,
    bestTimeSavingMin,
    skillAdvanceMin: skillAdvanceMin ?? null,
    hasDestinationAdvantage,
    hasAccessAdvantage,
    mechanisms,
  }
}

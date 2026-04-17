// lib/recommendation/band.ts
// Step 3: Combine clinical need and logistic benefit into a recommendation band.
//
// Band matrix:
//   HIGH   + STRONG   → strongly_favoured
//   HIGH   + MODERATE → strongly_favoured
//   HIGH   + MARGINAL → reasonable
//   HIGH   + NONE     → equipoise
//   MEDIUM + STRONG   → reasonable
//   MEDIUM + MODERATE → reasonable
//   MEDIUM + MARGINAL → equipoise
//   MEDIUM + NONE     → unlikely
//   LOW    + any      → unlikely
//   Any    + insufficient data → insufficient
//
// This matrix is intentionally visible and editable here.

import { CaseInput } from '@/types/case'
import { ComparisonResult, News2Result } from '@/types/calculations'
import { Hospital, AircraftBase } from '@/types/locations'
import {
  BandValue,
  ClinicalNeedAssessment,
  LogisticBenefitAssessment,
  RecommendationOutput,
} from '@/types/recommendation'
import { assessClinicalNeed } from './clinicalNeed'
import { assessLogisticBenefit } from './logisticBenefit'

const BAND_MATRIX: Record<
  ClinicalNeedAssessment['level'],
  Record<LogisticBenefitAssessment['level'], BandValue>
> = {
  high: {
    strong: 'strongly_favoured',
    moderate: 'strongly_favoured',
    marginal: 'reasonable',
    none: 'equipoise',
  },
  medium: {
    strong: 'reasonable',
    moderate: 'reasonable',
    marginal: 'equipoise',
    none: 'unlikely',
  },
  low: {
    strong: 'unlikely',
    moderate: 'unlikely',
    marginal: 'unlikely',
    none: 'unlikely',
  },
}

const BAND_LABELS: Record<BandValue, string> = {
  strongly_favoured: 'HEMS strongly favoured',
  reasonable: 'HEMS reasonable / consider',
  equipoise: 'Equipoise',
  unlikely: 'HEMS unlikely to add material benefit',
  insufficient: 'Insufficient information to assess',
}

const BAND_COLOURS: Record<BandValue, string> = {
  strongly_favoured: 'bg-green-600',
  reasonable: 'bg-green-400',
  equipoise: 'bg-yellow-500',
  unlikely: 'bg-orange-500',
  insufficient: 'bg-gray-400',
}

function detectUncertainties(
  caseInput: CaseInput,
  comparison: ComparisonResult,
  news2: News2Result
): string[] {
  const uncertainties: string[] = []

  if (news2.fieldsMissing.length > 0) {
    uncertainties.push(`NEWS2 score incomplete — missing: ${news2.fieldsMissing.join(', ')}`)
  }

  if (!caseInput.patient.onsetTime) {
    uncertainties.push('Onset time not recorded — symptom duration unknown')
  }

  if (caseInput.resources.currentNeedsMet === null) {
    uncertainties.push('Whether current on-scene resources meet patient needs is unknown')
  }

  if (caseInput.flags.extricationRequired) {
    uncertainties.push('Extrication time is defaulted — actual duration may differ significantly')
  }

  const defaultedSceneTime = comparison.defaultsUsed.some((d) => d.includes('scene time'))
  if (defaultedSceneTime) {
    uncertainties.push('HEMS scene time is defaulted — may be shorter or longer depending on interventions required')
  }

  const defaultedDestDelay = comparison.defaultsUsed.some((d) => d.includes('destination delay'))
  if (defaultedDestDelay) {
    uncertainties.push('HEMS destination delay is a default estimate — actual handover time may vary')
  }

  // Distance note
  uncertainties.push(
    'Distances calculated as straight-line (Haversine) — ground travel times may be longer in practice'
  )

  return uncertainties
}

export function generateRecommendation(
  caseInput: CaseInput,
  comparison: ComparisonResult,
  news2: News2Result,
  hospitals: Hospital[]
): RecommendationOutput {
  // Check for insufficient data
  const hasSufficientData =
    caseInput.location.candidateHospitalIds.length > 0 &&
    comparison.hems.length > 0

  if (!hasSufficientData) {
    return {
      band: 'insufficient',
      label: BAND_LABELS['insufficient'],
      colour: BAND_COLOURS['insufficient'],
      clinicalNeed: {
        level: 'low',
        drivers: ['Insufficient data to assess'],
        news2Score: null,
        news2Category: null,
        unmetCriticalCareNeed: false,
        timeCriticalCondition: false,
      },
      logisticBenefit: {
        level: 'none',
        drivers: [],
        bestTimeSavingMin: null,
        skillAdvanceMin: null,
        hasDestinationAdvantage: false,
        hasAccessAdvantage: false,
        mechanisms: [],
      },
      benefitMechanisms: [],
      supportingReasons: ['Insufficient location or transport data to run comparison'],
      uncertainties: ['Case entry incomplete — cannot calculate pathway comparison'],
      defaultsUsed: comparison.defaultsUsed,
    }
  }

  const clinicalNeed = assessClinicalNeed(caseInput, news2)
  const logisticBenefit = assessLogisticBenefit(caseInput, comparison, hospitals)

  // ── Override rule: MICA on scene + needs met + no logistic benefit ────────
  // When critical care is already on scene and the clinician reports needs as met,
  // HEMS adds no marginal clinical value regardless of raw acuity. The matrix
  // would otherwise return "Equipoise" for HIGH acuity + NONE logistic — but
  // "Equipoise" implies genuine uncertainty about HEMS value. In this scenario
  // the patient is being managed; HEMS only offers transport, which is captured
  // by logisticBenefit. If that is none or marginal, outcome is "unlikely."
  const ccNeedsAlreadyFullyMet =
    caseInput.resources.highestSkillOnScene === 'mica_critical_care' &&
    caseInput.resources.currentNeedsMet === true

  let band = BAND_MATRIX[clinicalNeed.level][logisticBenefit.level]

  if (
    ccNeedsAlreadyFullyMet &&
    (logisticBenefit.level === 'none' || logisticBenefit.level === 'marginal')
  ) {
    band = 'unlikely'
  }

  const supportingReasons = [
    ...clinicalNeed.drivers,
    ...logisticBenefit.drivers,
  ]

  const uncertainties = detectUncertainties(caseInput, comparison, news2)

  return {
    band,
    label: BAND_LABELS[band],
    colour: BAND_COLOURS[band],
    clinicalNeed,
    logisticBenefit,
    benefitMechanisms: logisticBenefit.mechanisms,
    supportingReasons,
    uncertainties,
    defaultsUsed: comparison.defaultsUsed,
  }
}

// lib/recommendation/clinicalNeed.ts
// Step 1: Assess clinical need level from case input and NEWS2 score.
// Returns a structured assessment with level (high/medium/low) and human-readable drivers.
// All logic is explicit — no scoring model, no ML.

import { CaseInput } from '@/types/case'
import { News2Result } from '@/types/calculations'
import { ClinicalNeedAssessment } from '@/types/recommendation'

export function assessClinicalNeed(
  caseInput: CaseInput,
  news2: News2Result
): ClinicalNeedAssessment {
  const { flags, resources, patient } = caseInput
  const drivers: string[] = []

  // ── Time-critical condition ───────────────────────────────────────────────
  let timeCriticalCondition = false

  if (flags.majorTrauma) {
    timeCriticalCondition = true
    drivers.push('Major trauma — time to haemorrhage control and surgical capability is critical')
  }

  if (flags.suspectedStrokeThrombectomy) {
    timeCriticalCondition = true
    drivers.push('Suspected LVO stroke — time to thrombectomy is directly related to functional outcome')
  }

  if (flags.suspectedSTEMI) {
    timeCriticalCondition = true
    drivers.push('Suspected STEMI — time to PCI / door-to-balloon is a key outcome determinant')
  }

  if (flags.deterioratingConsciousness) {
    timeCriticalCondition = true
    drivers.push('Deteriorating level of consciousness — suggests evolving brain injury or haemodynamic compromise')
  }

  if (patient.caseType === 'trauma' && flags.suspectedIntubationNeed) {
    timeCriticalCondition = true
    drivers.push('Suspected need for intubation in trauma — airway control is time-critical')
  }

  // ── Physiological acuity ──────────────────────────────────────────────────
  let physiologicallyHigh = false

  if (news2.score !== null && news2.score >= 7) {
    physiologicallyHigh = true
    drivers.push(`NEWS2 score ${news2.score} (${news2.riskCategory} risk) — high physiological acuity`)
  } else if (news2.score !== null && news2.score >= 5) {
    drivers.push(`NEWS2 score ${news2.score} (${news2.riskCategory} risk) — medium physiological acuity`)
  }

  if (flags.airwayCompromise) {
    physiologicallyHigh = true
    drivers.push('Airway compromise — immediate intervention risk')
  }

  // ── Unmet critical care need ──────────────────────────────────────────────
  const hasCriticalCareOnScene =
    resources.highestSkillOnScene === 'mica_critical_care'

  let unmetCriticalCareNeed = false

  if (
    !hasCriticalCareOnScene &&
    (flags.suspectedIntubationNeed ||
      flags.airwayCompromise ||
      flags.majorTrauma ||
      physiologicallyHigh)
  ) {
    unmetCriticalCareNeed = true
    drivers.push(
      `Critical care skill not on scene (highest: ${formatSkill(resources.highestSkillOnScene)}) — intubation / advanced intervention capability not available`
    )
  }

  if (resources.currentNeedsMet === false) {
    unmetCriticalCareNeed = true
    if (!drivers.some((d) => d.includes('not on scene'))) {
      drivers.push('Current on-scene skillset reported as not meeting patient needs')
    }
  }

  if (resources.currentNeedsMet === true && hasCriticalCareOnScene) {
    drivers.push('MICA / critical care already on scene — key interventions reportedly provided')
  }

  // ── Access / extrication ──────────────────────────────────────────────────
  if (flags.remoteOrDifficultAccess) {
    drivers.push('Remote or difficult access — ground resources may face significant delays reaching scene')
  }

  if (flags.extricationRequired) {
    drivers.push('Extrication required — prolonged scene time expected, early specialist presence beneficial')
  }

  // ── Other ─────────────────────────────────────────────────────────────────
  if (flags.otherTimeCriticalNeed) {
    drivers.push(`Other time-critical need noted: ${flags.otherTimeCriticalNeed}`)
  }

  // ── Level determination ───────────────────────────────────────────────────
  let level: ClinicalNeedAssessment['level']

  if (
    (timeCriticalCondition && unmetCriticalCareNeed) ||
    physiologicallyHigh ||
    flags.airwayCompromise ||
    (news2.score !== null && news2.score >= 7)
  ) {
    level = 'high'
  } else if (
    timeCriticalCondition ||
    unmetCriticalCareNeed ||
    (news2.score !== null && news2.score >= 5) ||
    flags.deterioratingConsciousness
  ) {
    level = 'medium'
  } else {
    level = 'low'
  }

  return {
    level,
    drivers,
    news2Score: news2.score,
    news2Category: news2.riskCategory,
    unmetCriticalCareNeed,
    timeCriticalCondition,
  }
}

function formatSkill(skill: string): string {
  const labels: Record<string, string> = {
    none: 'None',
    first_responder: 'First Responder',
    als: 'ALS',
    mica_critical_care: 'MICA / Critical Care',
  }
  return labels[skill] ?? skill
}

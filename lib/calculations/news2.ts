// lib/calculations/news2.ts
// NEWS2 (National Early Warning Score 2) calculator.
// Reference: Royal College of Physicians, NEWS2 2017.
// Calculates score from structured physiology input.
// Missing fields are tracked explicitly — the score is flagged as partial if any field is absent.

import { Physiology } from '@/types/case'
import { News2Result } from '@/types/calculations'

// ─── Scoring tables ──────────────────────────────────────────────────────────

function scoreRR(rr: number): number {
  if (rr <= 8) return 3
  if (rr <= 11) return 1
  if (rr <= 20) return 0
  if (rr <= 24) return 2
  return 3
}

function scoreSpO2(spo2: number, supplementalO2: boolean): number {
  // Scale 1 (no COPD): standard SpO2 scoring
  if (!supplementalO2) {
    if (spo2 <= 91) return 3
    if (spo2 <= 93) return 2
    if (spo2 <= 95) return 1
    return 0
  }
  // Scale 2 (supplemental O2): same thresholds for this PoC
  // Full Scale 2 requires known COPD status — simplified here
  if (spo2 <= 83) return 3
  if (spo2 <= 85) return 2
  if (spo2 <= 87) return 1
  if (spo2 <= 92) return 0
  if (spo2 <= 94) return 1
  if (spo2 <= 96) return 2
  return 3
}

function scoreSBP(sbp: number): number {
  if (sbp <= 90) return 3
  if (sbp <= 100) return 2
  if (sbp <= 110) return 1
  if (sbp <= 219) return 0
  return 3
}

function scoreHR(hr: number): number {
  if (hr <= 40) return 3
  if (hr <= 50) return 1
  if (hr <= 90) return 0
  if (hr <= 110) return 1
  if (hr <= 130) return 2
  return 3
}

function scoreTemp(temp: number): number {
  if (temp <= 35.0) return 3
  if (temp <= 36.0) return 1
  if (temp <= 38.0) return 0
  if (temp <= 39.0) return 1
  return 2
}

function scoreAVPU(avpu: string): number {
  if (avpu === 'alert') return 0
  return 3 // V, P, U all score 3 in NEWS2
}

// ─── Main function ───────────────────────────────────────────────────────────

export function calculateNEWS2(physiology: Physiology): News2Result {
  const breakdown: News2Result['breakdown'] = []
  const fieldsUsed: string[] = []
  const fieldsMissing: string[] = []
  let total = 0

  function add(
    param: string,
    value: number | string | undefined,
    scorer: (v: number | string) => number,
    displayValue: string
  ) {
    if (value === undefined || value === null) {
      fieldsMissing.push(param)
      return
    }
    const points = scorer(value as number & string)
    total += points
    fieldsUsed.push(param)
    breakdown.push({ parameter: param, value: displayValue, points })
  }

  add('Respiratory rate', physiology.respiratoryRate, (v) => scoreRR(v as number), `${physiology.respiratoryRate} /min`)
  add(
    'SpO₂',
    physiology.oxygenSaturation,
    (v) => scoreSpO2(v as number, physiology.supplementalO2),
    `${physiology.oxygenSaturation}%${physiology.supplementalO2 ? ' (on O₂)' : ''}`
  )
  add('Systolic BP', physiology.systolicBP, (v) => scoreSBP(v as number), `${physiology.systolicBP} mmHg`)
  add('Heart rate', physiology.heartRate, (v) => scoreHR(v as number), `${physiology.heartRate} bpm`)
  add('Temperature', physiology.temperature, (v) => scoreTemp(v as number), `${physiology.temperature}°C`)

  // Consciousness: prefer GCS, fall back to AVPU
  if (physiology.gcs !== undefined) {
    const avpuFromGCS: string = physiology.gcs >= 14 ? 'alert' : physiology.gcs >= 9 ? 'voice' : physiology.gcs >= 5 ? 'pain' : 'unresponsive'
    const points = scoreAVPU(avpuFromGCS)
    total += points
    fieldsUsed.push('Consciousness (from GCS)')
    breakdown.push({ parameter: 'Consciousness', value: `GCS ${physiology.gcs} → ${avpuFromGCS}`, points })
  } else if (physiology.avpu) {
    const points = scoreAVPU(physiology.avpu)
    total += points
    fieldsUsed.push('Consciousness (AVPU)')
    breakdown.push({ parameter: 'Consciousness', value: physiology.avpu.toUpperCase(), points })
  } else {
    fieldsMissing.push('Consciousness')
  }

  // Supplemental O2: +2 if on any supplemental O2
  if (physiology.supplementalO2) {
    total += 2
    breakdown.push({ parameter: 'Supplemental O₂', value: 'Yes', points: 2 })
  }

  const isComplete = fieldsMissing.length === 0
  const score = isComplete || fieldsUsed.length >= 4 ? total : null

  let riskCategory: News2Result['riskCategory'] = null
  if (score !== null) {
    if (score >= 7) riskCategory = 'high'
    else if (score >= 5) riskCategory = 'medium'
    else if (score >= 1) riskCategory = 'low'
    else riskCategory = 'low'
  }

  return {
    score,
    fieldsUsed,
    fieldsMissing,
    riskCategory,
    breakdown,
  }
}

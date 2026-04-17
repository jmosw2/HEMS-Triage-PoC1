// types/recommendation.ts
// Recommendation band and rationale output

export type BandValue =
  | 'strongly_favoured'
  | 'reasonable'
  | 'equipoise'
  | 'unlikely'
  | 'insufficient'

export type BenefitMechanism =
  | 'skill_to_scene'     // HEMS brings critical care skill sooner
  | 'destination'        // HEMS gets patient to better/faster hospital
  | 'access'             // HEMS solves geography/access problem

export type ClinicalNeedLevel = 'high' | 'medium' | 'low'
export type LogisticBenefitLevel = 'strong' | 'moderate' | 'marginal' | 'none'

export interface ClinicalNeedAssessment {
  level: ClinicalNeedLevel
  drivers: string[]
  news2Score: number | null
  news2Category: string | null
  unmetCriticalCareNeed: boolean
  timeCriticalCondition: boolean
}

export interface LogisticBenefitAssessment {
  level: LogisticBenefitLevel
  drivers: string[]
  bestTimeSavingMin: number | null
  skillAdvanceMin: number | null
  hasDestinationAdvantage: boolean
  hasAccessAdvantage: boolean
  mechanisms: BenefitMechanism[]
}

export interface RecommendationOutput {
  band: BandValue
  label: string
  colour: string // Tailwind bg colour class for the band
  clinicalNeed: ClinicalNeedAssessment
  logisticBenefit: LogisticBenefitAssessment
  benefitMechanisms: BenefitMechanism[]
  supportingReasons: string[]
  uncertainties: string[]
  defaultsUsed: string[]
}

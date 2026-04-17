// types/case.ts
// Core case input schema — all fields the user can enter

export type AgeGroup = 'infant' | 'child' | 'adult' | 'elderly'

export type CaseType =
  | 'trauma'
  | 'stroke'
  | 'cardiac'
  | 'respiratory'
  | 'sepsis'
  | 'other'

export type ConsciousnessLevel = 'alert' | 'voice' | 'pain' | 'unresponsive'

export type SkillLevel =
  | 'none'
  | 'first_responder'
  | 'als'
  | 'mica_critical_care'

export interface PatientInfo {
  ageGroup: AgeGroup
  caseType: CaseType
  freeSummary: string
  suspectedCondition: string
  onsetTime: string // ISO string or empty string if unknown
  mechanismOfInjury: string // trauma only, otherwise empty
}

export interface Physiology {
  heartRate?: number
  respiratoryRate?: number
  systolicBP?: number
  oxygenSaturation?: number
  temperature?: number
  gcs?: number // 3–15
  avpu?: ConsciousnessLevel
  supplementalO2: boolean
}

export interface ClinicalFlags {
  airwayCompromise: boolean
  deterioratingConsciousness: boolean
  suspectedIntubationNeed: boolean
  suspectedStrokeThrombectomy: boolean
  suspectedSTEMI: boolean
  majorTrauma: boolean
  extricationRequired: boolean
  remoteOrDifficultAccess: boolean
  otherTimeCriticalNeed: string // free text, empty if none
}

export interface SceneResources {
  highestSkillOnScene: SkillLevel
  interventionsProvided: string // free text
  currentNeedsMet: boolean | null // null = unknown
}

export interface LocationContext {
  sceneLocationId: string // references a mock location id, or 'custom'
  sceneCoords: { lat: number; lng: number }
  aircraftBaseId: string // references a mock aircraft base
  candidateHospitalIds: string[] // which hospitals to compare
}

export interface CaseInput {
  id: string
  name: string
  patient: PatientInfo
  physiology: Physiology
  flags: ClinicalFlags
  resources: SceneResources
  location: LocationContext
  createdAt: string
}

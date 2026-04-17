// lib/mock-data/demoCases.ts
// Four preset demo cases covering the key HEMS benefit / no-benefit scenarios.
// These are fictional clinical cases for demonstration purposes only.

import { CaseInput } from '@/types/case'

export const demoCases: CaseInput[] = [
  // ─────────────────────────────────────────────────────────────────────────────
  // Case 1: Severe trauma far from definitive care
  // Expected output: HEMS strongly favoured
  // Mechanism: skill-to-scene + destination benefit (large time saving)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'demo_trauma_rural',
    name: 'Demo 1 – Rural high-speed trauma',
    patient: {
      ageGroup: 'adult',
      caseType: 'trauma',
      freeSummary:
        'Male driver, high-speed MVC on rural highway. Unrestrained. Significant intrusion. Found in wreckage with head injury and chest deformity.',
      suspectedCondition: 'Severe TBI + thoracic trauma',
      onsetTime: '',
      mechanismOfInjury: 'High-speed MVA, significant intrusion, unrestrained driver',
    },
    physiology: {
      heartRate: 118,
      respiratoryRate: 28,
      systolicBP: 88,
      oxygenSaturation: 90,
      temperature: 36.8,
      gcs: 9,
      avpu: 'voice',
      supplementalO2: true,
    },
    flags: {
      airwayCompromise: true,
      deterioratingConsciousness: true,
      suspectedIntubationNeed: true,
      suspectedStrokeThrombectomy: false,
      suspectedSTEMI: false,
      majorTrauma: true,
      extricationRequired: true,
      remoteOrDifficultAccess: false,
      otherTimeCriticalNeed: 'Possible haemothorax, hypotensive',
    },
    resources: {
      highestSkillOnScene: 'als',
      interventionsProvided: 'O2, IV access, c-spine precautions, BVM',
      currentNeedsMet: false,
    },
    location: {
      sceneLocationId: 'rural_highway',
      sceneCoords: { lat: -37.350, lng: 145.300 },
      aircraftBaseId: 'base_metro',
      candidateHospitalIds: ['major_trauma_centre', 'regional_level2'],
    },
    createdAt: new Date().toISOString(),
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // Case 2: Suspected LVO stroke — thrombectomy pathway
  // Expected output: HEMS strongly favoured / reasonable
  // Mechanism: destination benefit (direct to thrombectomy centre)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'demo_stroke_lvo',
    name: 'Demo 2 – Suspected LVO stroke',
    patient: {
      ageGroup: 'elderly',
      caseType: 'stroke',
      freeSummary:
        'Female, 72, sudden onset dense left hemiplegia and aphasia. Last seen well 45 minutes ago. History of AF.',
      suspectedCondition: 'Large vessel occlusion (LVO) stroke — thrombectomy candidate',
      onsetTime: new Date(Date.now() - 45 * 60000).toISOString(),
      mechanismOfInjury: '',
    },
    physiology: {
      heartRate: 88,
      respiratoryRate: 20,
      systolicBP: 168,
      oxygenSaturation: 95,
      temperature: 37.1,
      gcs: 11,
      avpu: 'voice',
      supplementalO2: false,
    },
    flags: {
      airwayCompromise: false,
      deterioratingConsciousness: false,
      suspectedIntubationNeed: false,
      suspectedStrokeThrombectomy: true,
      suspectedSTEMI: false,
      majorTrauma: false,
      extricationRequired: false,
      remoteOrDifficultAccess: false,
      otherTimeCriticalNeed: 'LVO — time to thrombectomy critical. Ground to nearest hospital bypasses thrombectomy capability.',
    },
    resources: {
      highestSkillOnScene: 'als',
      interventionsProvided: 'O2, IV access, blood glucose checked (normal)',
      currentNeedsMet: true,
    },
    location: {
      sceneLocationId: 'semi_rural_north',
      sceneCoords: { lat: -37.480, lng: 145.080 },
      aircraftBaseId: 'base_north',
      candidateHospitalIds: ['major_trauma_centre', 'thrombectomy_centre', 'regional_level2'],
    },
    createdAt: new Date().toISOString(),
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // Case 3: Critically unwell patient already attended by MICA — HEMS adds little
  // Expected output: HEMS unlikely to add material benefit
  // Mechanism: needs already met, no time saving, close to hospital
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'demo_mica_met_needs',
    name: 'Demo 3 – MICA on scene, needs met',
    patient: {
      ageGroup: 'adult',
      caseType: 'sepsis',
      freeSummary:
        'Male, 55, nursing home resident. Decreased consciousness, pyrexia, hypotension. MICA crew on scene, patient intubated, lines in, vasopressors running.',
      suspectedCondition: 'Septic shock — intubated and stabilised by MICA',
      onsetTime: '',
      mechanismOfInjury: '',
    },
    physiology: {
      heartRate: 110,
      respiratoryRate: 16, // intubated, controlled ventilation
      systolicBP: 92,      // on vasopressors
      oxygenSaturation: 98,
      temperature: 38.9,
      gcs: 3,              // post-intubation sedation
      avpu: 'unresponsive',
      supplementalO2: true,
    },
    flags: {
      airwayCompromise: false,      // managed — intubated
      deterioratingConsciousness: false,
      suspectedIntubationNeed: false, // already intubated
      suspectedStrokeThrombectomy: false,
      suspectedSTEMI: false,
      majorTrauma: false,
      extricationRequired: false,
      remoteOrDifficultAccess: false,
      otherTimeCriticalNeed: '',
    },
    resources: {
      highestSkillOnScene: 'mica_critical_care',
      interventionsProvided: 'RSI / intubation, central line, vasopressors commenced, fluid bolus given',
      currentNeedsMet: true,
    },
    location: {
      sceneLocationId: 'suburban_street',
      sceneCoords: { lat: -37.860, lng: 145.050 },
      aircraftBaseId: 'base_metro',
      candidateHospitalIds: ['major_trauma_centre', 'regional_level2'],
    },
    createdAt: new Date().toISOString(),
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // Case 4: Moderate acuity case where HEMS is slower than ground
  // Expected output: HEMS unlikely / equipoise
  // Mechanism: close to hospital, ground faster, moderate acuity
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'demo_ground_faster',
    name: 'Demo 4 – Ground faster than HEMS',
    patient: {
      ageGroup: 'adult',
      caseType: 'cardiac',
      freeSummary:
        'Male, 48, central chest pain 20 minutes. ECG shows possible STEMI. ALS crew on scene, city centre location. Nearest cath lab is 4 km away.',
      suspectedCondition: 'Possible STEMI — PCI pathway',
      onsetTime: new Date(Date.now() - 20 * 60000).toISOString(),
      mechanismOfInjury: '',
    },
    physiology: {
      heartRate: 72,
      respiratoryRate: 16,
      systolicBP: 128,
      oxygenSaturation: 97,
      temperature: 37.0,
      gcs: 15,
      avpu: 'alert',
      supplementalO2: false,
    },
    flags: {
      airwayCompromise: false,
      deterioratingConsciousness: false,
      suspectedIntubationNeed: false,
      suspectedStrokeThrombectomy: false,
      suspectedSTEMI: true,
      majorTrauma: false,
      extricationRequired: false,
      remoteOrDifficultAccess: false,
      otherTimeCriticalNeed: 'STEMI — PCI pathway. Cardiac centre is 4 km away by road.',
    },
    resources: {
      highestSkillOnScene: 'als',
      interventionsProvided: 'Aspirin, GTN, IV access, 12-lead ECG transmitted',
      currentNeedsMet: true,
    },
    location: {
      sceneLocationId: 'city_centre',
      sceneCoords: { lat: -37.815, lng: 144.965 },
      aircraftBaseId: 'base_metro',
      candidateHospitalIds: ['cardiac_centre', 'major_trauma_centre'],
    },
    createdAt: new Date().toISOString(),
  },
]

export const getDemoCase = (id: string): CaseInput | undefined =>
  demoCases.find((c) => c.id === id)

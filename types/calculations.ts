// types/calculations.ts
// Output types from the calculation engine

export interface TimeComponent {
  name: string       // human-readable label
  valueMin: number   // value in minutes
  isDefault: boolean // true if this value came from config, not user input
  formula?: string   // optional: the formula that produced this value
}

export interface TimeBreakdown {
  components: TimeComponent[]
  totalMin: number
  formula: string // the full formula string for display
}

export interface PathwayResult {
  pathwayId: string  // e.g. "hems_level1", "ground_level2"
  label: string
  transport: 'hems' | 'ground'
  breakdown: TimeBreakdown
  hospitalId: string
  hospitalName: string
  hospitalCapabilities: string[]
  feasible: boolean  // false if e.g. aircraft not available
  infeasibilityReason?: string
}

export interface SkillAdvanceResult {
  hemsSkillArrivalMin: number // reflex + flight_A
  groundSkillArrivalMin: number | null // time for ground CC to arrive, if applicable
  advanceMin: number | null // positive = HEMS faster
  hemsBreakdown: TimeBreakdown
}

export interface ComparisonResult {
  ground: PathwayResult[]
  hems: PathwayResult[]
  skillAdvance: SkillAdvanceResult
  timeSavings: {
    groundPathwayId: string
    hemsPathwayId: string
    groundTotalMin: number
    hemsTotalMin: number
    savingMin: number // positive = HEMS faster
  }[]
  defaultsUsed: string[]
  distancesKm: {
    aircraftToScene: number
    sceneToHospitalMap: Record<string, number>
  }
}

// NEWS2 score output
export interface News2Result {
  score: number | null // null if insufficient data
  fieldsUsed: string[]
  fieldsMissing: string[]
  riskCategory: 'low' | 'medium' | 'high' | null
  breakdown: { parameter: string; value: string; points: number }[]
}

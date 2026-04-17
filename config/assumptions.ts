// config/assumptions.ts
// All default timing and speed assumptions in one place.
// These values are surfaced in the UI settings drawer so users can inspect and edit them.
// Every value that feeds a calculation is drawn from this object — nothing is hardcoded elsewhere.

export interface Assumptions {
  // Ground transport
  groundSpeedKmh: number          // average road speed, no L&S
  lightsSirensModifier: number    // multiplier on drive time with L&S (e.g. 0.75 = 25% faster)
  extricationTimeMin: number      // default extrication time if flag set and no specific value given
  packagingTimeMin: number        // time to package patient for transport (both ground and HEMS)

  // HEMS
  hemsReflexTimeMin: number       // time from tasking to aircraft lifting (at base)
  hemsReflexRepositionedTimeMin: number  // if aircraft is already airborne / repositioned
  hemsSceneTimeMin: number        // default time on scene for HEMS crew
  hemsDestinationDelayMin: number // time from aircraft landing to patient in ED (handover)
  helicopterSpeedKmh: number      // average cruise speed

  // Skill arrival
  groundCriticalCareResponseMin: number // estimated time for ground CC (e.g. MICA) to reach scene if not present
}

export const defaultAssumptions: Assumptions = {
  groundSpeedKmh: 60,
  lightsSirensModifier: 0.75,
  extricationTimeMin: 20,
  packagingTimeMin: 5,

  hemsReflexTimeMin: 3,
  hemsReflexRepositionedTimeMin: 0,
  hemsSceneTimeMin: 15,
  hemsDestinationDelayMin: 10,
  helicopterSpeedKmh: 240,

  groundCriticalCareResponseMin: 45,
}

// Human-readable labels and descriptions for the settings drawer
export const assumptionMeta: Record<keyof Assumptions, { label: string; description: string; unit: string }> = {
  groundSpeedKmh: {
    label: 'Ground speed (no L&S)',
    description: 'Average ambulance road speed without lights and sirens',
    unit: 'km/h',
  },
  lightsSirensModifier: {
    label: 'Lights & sirens modifier',
    description: 'Multiplier applied to drive time when L&S active (e.g. 0.75 = 25% faster)',
    unit: 'multiplier',
  },
  extricationTimeMin: {
    label: 'Default extrication time',
    description: 'Used when extrication flag is set and no specific time is provided',
    unit: 'min',
  },
  packagingTimeMin: {
    label: 'Packaging time',
    description: 'Time to package patient for transport (applied to both ground and HEMS)',
    unit: 'min',
  },
  hemsReflexTimeMin: {
    label: 'HEMS reflex time (at base)',
    description: 'Time from tasking to aircraft lifting when crew is at base',
    unit: 'min',
  },
  hemsReflexRepositionedTimeMin: {
    label: 'HEMS reflex time (repositioned)',
    description: 'Time from tasking to aircraft lifting when already airborne or at a forward position',
    unit: 'min',
  },
  hemsSceneTimeMin: {
    label: 'HEMS scene time',
    description: 'Default time HEMS crew spends on scene before transport',
    unit: 'min',
  },
  hemsDestinationDelayMin: {
    label: 'HEMS destination delay',
    description: 'Time from aircraft landing to patient handover at receiving hospital',
    unit: 'min',
  },
  helicopterSpeedKmh: {
    label: 'Helicopter speed',
    description: 'Average helicopter cruise speed (point-to-point, not accounting for wind)',
    unit: 'km/h',
  },
  groundCriticalCareResponseMin: {
    label: 'Ground CC response time',
    description: 'Estimated time for a ground critical care resource to reach the scene if not already present',
    unit: 'min',
  },
}

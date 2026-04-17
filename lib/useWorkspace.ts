'use client'
// lib/useWorkspace.ts
// Central state and derived calculations for the workspace.
// All computation is triggered by case or assumption changes.
// Keeps UI components free of calculation logic.

import { useState, useMemo } from 'react'
import { CaseInput } from '@/types/case'
import { ComparisonResult, News2Result } from '@/types/calculations'
import { RecommendationOutput } from '@/types/recommendation'
import { Assumptions, defaultAssumptions } from '@/config/assumptions'
import { mockHospitals } from '@/lib/mock-data/hospitals'
import { mockAircraftBases } from '@/lib/mock-data/aircraft'
import { demoCases } from '@/lib/mock-data/demoCases'
import { calculateNEWS2 } from '@/lib/calculations/news2'
import { runComparison } from '@/lib/calculations/comparison'
import { generateRecommendation } from '@/lib/recommendation/band'

export function useWorkspace() {
  const [activeCase, setActiveCase] = useState<CaseInput>(demoCases[0])
  const [assumptions, setAssumptions] = useState<Assumptions>(defaultAssumptions)

  // Derived: NEWS2
  const news2: News2Result = useMemo(
    () => calculateNEWS2(activeCase.physiology),
    [activeCase.physiology]
  )

  // Derived: comparison
  const comparison: ComparisonResult | null = useMemo(() => {
    const aircraft = mockAircraftBases.find(
      (b) => b.id === activeCase.location.aircraftBaseId
    )
    if (!aircraft) return null

    const hospitals = mockHospitals.filter((h) =>
      activeCase.location.candidateHospitalIds.includes(h.id)
    )
    if (hospitals.length === 0) return null

    return runComparison(activeCase, hospitals, aircraft, assumptions)
  }, [activeCase, assumptions])

  // Derived: recommendation
  const recommendation: RecommendationOutput | null = useMemo(() => {
    if (!comparison) return null
    const hospitals = mockHospitals.filter((h) =>
      activeCase.location.candidateHospitalIds.includes(h.id)
    )
    return generateRecommendation(activeCase, comparison, news2, hospitals)
  }, [activeCase, comparison, news2])

  // Load a preset demo case
  function loadDemoCase(id: string) {
    const found = demoCases.find((c) => c.id === id)
    if (found) setActiveCase(found)
  }

  // Partial update helpers
  function updateCase(partial: Partial<CaseInput>) {
    setActiveCase((prev) => ({ ...prev, ...partial }))
  }

  function updateAssumption<K extends keyof Assumptions>(
    key: K,
    value: Assumptions[K]
  ) {
    setAssumptions((prev) => ({ ...prev, [key]: value }))
  }

  function resetAssumptions() {
    setAssumptions(defaultAssumptions)
  }

  return {
    activeCase,
    setActiveCase,
    updateCase,
    loadDemoCase,
    assumptions,
    updateAssumption,
    resetAssumptions,
    news2,
    comparison,
    recommendation,
    demoCases,
    hospitals: mockHospitals,
    aircraftBases: mockAircraftBases,
  }
}

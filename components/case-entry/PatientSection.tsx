'use client'
import React from 'react'
import { CaseInput, AgeGroup, CaseType } from '@/types/case'
import { FieldInput } from '@/components/shared/FieldInput'
import { SelectInput } from '@/components/shared/SelectInput'

interface Props {
  patient: CaseInput['patient']
  onChange: (partial: Partial<CaseInput['patient']>) => void
}

const AGE_GROUPS: { value: AgeGroup; label: string }[] = [
  { value: 'infant', label: 'Infant (< 1 yr)' },
  { value: 'child', label: 'Child (1–15)' },
  { value: 'adult', label: 'Adult (16–64)' },
  { value: 'elderly', label: 'Elderly (65+)' },
]

const CASE_TYPES: { value: CaseType; label: string }[] = [
  { value: 'trauma', label: 'Trauma' },
  { value: 'stroke', label: 'Stroke' },
  { value: 'cardiac', label: 'Cardiac' },
  { value: 'respiratory', label: 'Respiratory' },
  { value: 'sepsis', label: 'Sepsis' },
  { value: 'other', label: 'Other' },
]

export function PatientSection({ patient, onChange }: Props) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Patient</h3>

      <div className="grid grid-cols-2 gap-2">
        <SelectInput
          label="Age group"
          id="age-group"
          value={patient.ageGroup}
          options={AGE_GROUPS}
          onChange={(v) => onChange({ ageGroup: v })}
        />
        <SelectInput
          label="Case type"
          id="case-type"
          value={patient.caseType}
          options={CASE_TYPES}
          onChange={(v) => onChange({ caseType: v })}
        />
      </div>

      <FieldInput
        label="Suspected condition"
        id="suspected-condition"
        value={patient.suspectedCondition}
        onChange={(v) => onChange({ suspectedCondition: v })}
        placeholder="e.g. Severe TBI + thoracic trauma"
      />

      <div>
        <label htmlFor="free-summary" className="block text-xs font-medium text-slate-600 mb-0.5">
          Case summary
        </label>
        <textarea
          id="free-summary"
          rows={3}
          value={patient.freeSummary}
          onChange={(e) => onChange({ freeSummary: e.target.value })}
          placeholder="Brief clinical narrative..."
          className="block w-full rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 focus:border-blue-500 focus:outline-none resize-none"
        />
      </div>

      {patient.caseType === 'trauma' && (
        <FieldInput
          label="Mechanism of injury"
          id="mechanism"
          value={patient.mechanismOfInjury}
          onChange={(v) => onChange({ mechanismOfInjury: v })}
          placeholder="e.g. High-speed MVA, unrestrained"
        />
      )}
    </div>
  )
}

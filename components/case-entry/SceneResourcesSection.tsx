'use client'
import React from 'react'
import { SceneResources, SkillLevel } from '@/types/case'
import { SelectInput } from '@/components/shared/SelectInput'
import { FieldInput } from '@/components/shared/FieldInput'

interface Props {
  resources: SceneResources
  onChange: (partial: Partial<SceneResources>) => void
}

const SKILL_OPTIONS: { value: SkillLevel; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'first_responder', label: 'First Responder' },
  { value: 'als', label: 'ALS' },
  { value: 'mica_critical_care', label: 'MICA / Critical Care' },
]

const NEEDS_MET_OPTIONS: { value: string; label: string }[] = [
  { value: 'unknown', label: 'Unknown' },
  { value: 'yes', label: 'Yes — current resources meet needs' },
  { value: 'no', label: 'No — needs exceed on-scene capability' },
]

export function SceneResourcesSection({ resources, onChange }: Props) {
  const needsMetValue =
    resources.currentNeedsMet === null
      ? 'unknown'
      : resources.currentNeedsMet
        ? 'yes'
        : 'no'

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        Resources on scene
      </h3>

      <SelectInput
        label="Highest skill level on scene"
        id="skill-level"
        value={resources.highestSkillOnScene}
        options={SKILL_OPTIONS}
        onChange={(v) => onChange({ highestSkillOnScene: v })}
      />

      <div>
        <label htmlFor="interventions" className="block text-xs font-medium text-slate-600 mb-0.5">
          Interventions already provided
        </label>
        <textarea
          id="interventions"
          rows={2}
          value={resources.interventionsProvided}
          onChange={(e) => onChange({ interventionsProvided: e.target.value })}
          placeholder="e.g. O₂, IV access, BVM, c-spine"
          className="block w-full rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 focus:border-blue-500 focus:outline-none resize-none"
        />
      </div>

      <SelectInput
        label="Does current skillset meet patient needs?"
        id="needs-met"
        value={needsMetValue}
        options={NEEDS_MET_OPTIONS}
        onChange={(v) =>
          onChange({
            currentNeedsMet: v === 'unknown' ? null : v === 'yes',
          })
        }
      />
    </div>
  )
}

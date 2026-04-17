'use client'
import React from 'react'
import { ClinicalFlags } from '@/types/case'
import { FlagToggle } from '@/components/shared/FlagToggle'
import { FieldInput } from '@/components/shared/FieldInput'

interface Props {
  flags: ClinicalFlags
  onChange: (partial: Partial<ClinicalFlags>) => void
}

export function ClinicalFlagsSection({ flags, onChange }: Props) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Clinical flags</h3>

      <div className="space-y-1.5">
        <FlagToggle label="Airway compromise" highlight="red"
          checked={flags.airwayCompromise}
          onChange={(v) => onChange({ airwayCompromise: v })} />
        <FlagToggle label="Deteriorating consciousness" highlight="red"
          checked={flags.deterioratingConsciousness}
          onChange={(v) => onChange({ deterioratingConsciousness: v })} />
        <FlagToggle label="Suspected intubation need" highlight="red"
          checked={flags.suspectedIntubationNeed}
          onChange={(v) => onChange({ suspectedIntubationNeed: v })} />
        <FlagToggle label="Suspected stroke thrombectomy candidate" highlight="amber"
          checked={flags.suspectedStrokeThrombectomy}
          onChange={(v) => onChange({ suspectedStrokeThrombectomy: v })} />
        <FlagToggle label="Suspected STEMI / PCI need" highlight="amber"
          checked={flags.suspectedSTEMI}
          onChange={(v) => onChange({ suspectedSTEMI: v })} />
        <FlagToggle label="Major trauma" highlight="red"
          checked={flags.majorTrauma}
          onChange={(v) => onChange({ majorTrauma: v })} />
        <FlagToggle label="Extrication required" highlight="amber"
          checked={flags.extricationRequired}
          onChange={(v) => onChange({ extricationRequired: v })} />
        <FlagToggle label="Remote / difficult access" highlight="amber"
          checked={flags.remoteOrDifficultAccess}
          onChange={(v) => onChange({ remoteOrDifficultAccess: v })} />
      </div>

      <FieldInput
        label="Other time-critical need (free text)"
        id="other-need"
        value={flags.otherTimeCriticalNeed}
        onChange={(v) => onChange({ otherTimeCriticalNeed: v })}
        placeholder="Optional — describe any other urgency"
      />
    </div>
  )
}

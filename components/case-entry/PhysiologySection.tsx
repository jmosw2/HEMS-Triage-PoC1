'use client'
import React from 'react'
import { Physiology, ConsciousnessLevel } from '@/types/case'
import { News2Result } from '@/types/calculations'
import { FieldInput } from '@/components/shared/FieldInput'
import { SelectInput } from '@/components/shared/SelectInput'
import { FlagToggle } from '@/components/shared/FlagToggle'

interface Props {
  physiology: Physiology
  news2: News2Result
  onChange: (partial: Partial<Physiology>) => void
}

const AVPU_OPTIONS: { value: ConsciousnessLevel; label: string }[] = [
  { value: 'alert', label: 'A — Alert' },
  { value: 'voice', label: 'V — Voice' },
  { value: 'pain', label: 'P — Pain' },
  { value: 'unresponsive', label: 'U — Unresponsive' },
]

const NEWS2_COLOURS: Record<string, string> = {
  low: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  medium: 'bg-orange-100 text-orange-800 border-orange-300',
  high: 'bg-red-100 text-red-800 border-red-300',
}

export function PhysiologySection({ physiology, news2, onChange }: Props) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Physiology</h3>

      <div className="grid grid-cols-3 gap-2">
        <FieldInput label="HR" id="hr" type="number" value={physiology.heartRate}
          onChange={(v) => onChange({ heartRate: v ? Number(v) : undefined })}
          placeholder="—" unit="bpm" min={10} max={300} />
        <FieldInput label="RR" id="rr" type="number" value={physiology.respiratoryRate}
          onChange={(v) => onChange({ respiratoryRate: v ? Number(v) : undefined })}
          placeholder="—" unit="/min" min={0} max={80} />
        <FieldInput label="SBP" id="sbp" type="number" value={physiology.systolicBP}
          onChange={(v) => onChange({ systolicBP: v ? Number(v) : undefined })}
          placeholder="—" unit="mmHg" min={40} max={280} />
        <FieldInput label="SpO₂" id="spo2" type="number" value={physiology.oxygenSaturation}
          onChange={(v) => onChange({ oxygenSaturation: v ? Number(v) : undefined })}
          placeholder="—" unit="%" min={50} max={100} />
        <FieldInput label="Temp" id="temp" type="number" value={physiology.temperature}
          onChange={(v) => onChange({ temperature: v ? Number(v) : undefined })}
          placeholder="—" unit="°C" min={25} max={45} />
        <FieldInput label="GCS" id="gcs" type="number" value={physiology.gcs}
          onChange={(v) => onChange({ gcs: v ? Number(v) : undefined })}
          placeholder="—" unit="/15" min={3} max={15} />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <SelectInput label="AVPU" id="avpu" value={physiology.avpu ?? 'alert'}
          options={AVPU_OPTIONS}
          onChange={(v) => onChange({ avpu: v })} />
        <div className="flex items-end pb-1">
          <FlagToggle label="Supplemental O₂" checked={physiology.supplementalO2}
            onChange={(v) => onChange({ supplementalO2: v })} />
        </div>
      </div>

      {/* NEWS2 result */}
      <div className={`rounded border px-2 py-1.5 ${
        news2.score !== null && news2.riskCategory
          ? NEWS2_COLOURS[news2.riskCategory]
          : 'bg-slate-50 text-slate-500 border-slate-200'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold">
            NEWS2:{' '}
            {news2.score !== null
              ? `${news2.score} — ${news2.riskCategory} risk`
              : 'Incomplete data'}
          </span>
          {news2.fieldsMissing.length > 0 && (
            <span className="text-xs opacity-75">
              Missing: {news2.fieldsMissing.join(', ')}
            </span>
          )}
        </div>
        {news2.score !== null && (
          <div className="mt-1 flex flex-wrap gap-1">
            {news2.breakdown.map((b) => (
              <span
                key={b.parameter}
                className={`inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-xs ${
                  b.points > 0 ? 'bg-white/60 font-medium' : 'opacity-60'
                }`}
              >
                {b.parameter}: {b.points > 0 ? `+${b.points}` : '0'}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

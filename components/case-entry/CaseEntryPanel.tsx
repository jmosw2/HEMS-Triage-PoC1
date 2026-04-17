'use client'
import React, { useState } from 'react'
import { CaseInput } from '@/types/case'
import { News2Result } from '@/types/calculations'
import { Hospital, AircraftBase } from '@/types/locations'
import { mockSceneLocations } from '@/lib/mock-data/aircraft'
import { demoCases } from '@/lib/mock-data/demoCases'
import { PatientSection } from './PatientSection'
import { PhysiologySection } from './PhysiologySection'
import { ClinicalFlagsSection } from './ClinicalFlagsSection'
import { SceneResourcesSection } from './SceneResourcesSection'
import { LocationSection } from './LocationSection'

interface Props {
  activeCase: CaseInput
  news2: News2Result
  hospitals: Hospital[]
  aircraftBases: AircraftBase[]
  onUpdate: (partial: Partial<CaseInput>) => void
  onLoadDemo: (id: string) => void
}

type Section = 'patient' | 'physiology' | 'flags' | 'resources' | 'location'

export function CaseEntryPanel({
  activeCase, news2, hospitals, aircraftBases, onUpdate, onLoadDemo,
}: Props) {
  const [openSections, setOpenSections] = useState<Set<Section>>(
    new Set(['patient', 'physiology', 'flags', 'resources', 'location'])
  )

  function toggleSection(s: Section) {
    setOpenSections((prev) => {
      const next = new Set(prev)
      next.has(s) ? next.delete(s) : next.add(s)
      return next
    })
  }

  function open(s: Section) {
    return openSections.has(s)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header + demo switcher */}
      <div className="px-3 py-2 border-b border-slate-200 bg-white shrink-0">
        <div className="flex items-center justify-between mb-1.5">
          <h2 className="text-sm font-bold text-slate-800">Case entry</h2>
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-0.5">Load demo case</label>
          <select
            value={activeCase.id}
            onChange={(e) => onLoadDemo(e.target.value)}
            className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            {demoCases.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Scrollable form */}
      <div className="flex-1 overflow-y-auto thin-scroll px-3 py-2 space-y-0">

        <Accordion label="Patient & case" open={open('patient')} onToggle={() => toggleSection('patient')}>
          <PatientSection
            patient={activeCase.patient}
            onChange={(p) => onUpdate({ patient: { ...activeCase.patient, ...p } })}
          />
        </Accordion>

        <Accordion label="Physiology" open={open('physiology')} onToggle={() => toggleSection('physiology')}>
          <PhysiologySection
            physiology={activeCase.physiology}
            news2={news2}
            onChange={(p) => onUpdate({ physiology: { ...activeCase.physiology, ...p } })}
          />
        </Accordion>

        <Accordion label="Clinical flags" open={open('flags')} onToggle={() => toggleSection('flags')}>
          <ClinicalFlagsSection
            flags={activeCase.flags}
            onChange={(p) => onUpdate({ flags: { ...activeCase.flags, ...p } })}
          />
        </Accordion>

        <Accordion label="Resources on scene" open={open('resources')} onToggle={() => toggleSection('resources')}>
          <SceneResourcesSection
            resources={activeCase.resources}
            onChange={(p) => onUpdate({ resources: { ...activeCase.resources, ...p } })}
          />
        </Accordion>

        <Accordion label="Location & transport" open={open('location')} onToggle={() => toggleSection('location')}>
          <LocationSection
            location={activeCase.location}
            hospitals={hospitals}
            aircraftBases={aircraftBases}
            sceneLocations={mockSceneLocations}
            onChange={(p) => onUpdate({ location: { ...activeCase.location, ...p } })}
          />
        </Accordion>

      </div>
    </div>
  )
}

// ── Accordion sub-component ───────────────────────────────────────────────────

function Accordion({
  label, open, onToggle, children,
}: {
  label: string
  open: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between py-2 text-left"
      >
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <span className="text-slate-400 text-xs">{open ? '▲' : '▼'}</span>
      </button>
      {open && <div className="pb-3">{children}</div>}
    </div>
  )
}

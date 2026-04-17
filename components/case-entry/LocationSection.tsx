'use client'
import React from 'react'
import { LocationContext } from '@/types/case'
import { Hospital, AircraftBase, NamedLocation } from '@/types/locations'
import { SelectInput } from '@/components/shared/SelectInput'

interface Props {
  location: LocationContext
  hospitals: Hospital[]
  aircraftBases: AircraftBase[]
  sceneLocations: NamedLocation[]
  onChange: (partial: Partial<LocationContext>) => void
}

export function LocationSection({
  location, hospitals, aircraftBases, sceneLocations, onChange,
}: Props) {
  const sceneOptions = [
    ...sceneLocations.map((l) => ({ value: l.id, label: l.name })),
  ]

  const baseOptions = aircraftBases.map((b) => ({
    value: b.id,
    label: b.name + (b.isRepositioned ? ' (repositioned)' : ''),
  }))

  function toggleHospital(id: string) {
    const current = location.candidateHospitalIds
    const updated = current.includes(id)
      ? current.filter((h) => h !== id)
      : [...current, id]
    onChange({ candidateHospitalIds: updated })
  }

  // Sync coords when scene changes
  function handleSceneChange(id: string) {
    const found = sceneLocations.find((l) => l.id === id)
    onChange({
      sceneLocationId: id,
      sceneCoords: found ? found.coords : location.sceneCoords,
    })
  }

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        Location &amp; transport
      </h3>

      <SelectInput
        label="Scene location"
        id="scene-location"
        value={location.sceneLocationId}
        options={sceneOptions}
        onChange={handleSceneChange}
      />

      <div className="text-xs text-slate-400 font-mono">
        Scene coords: {location.sceneCoords.lat.toFixed(4)},{' '}
        {location.sceneCoords.lng.toFixed(4)}
      </div>

      <SelectInput
        label="Aircraft base"
        id="aircraft-base"
        value={location.aircraftBaseId}
        options={baseOptions}
        onChange={(v) => onChange({ aircraftBaseId: v })}
      />

      <div className="space-y-1">
        <p className="text-xs font-medium text-slate-600">
          Candidate hospitals (select to compare)
        </p>
        {hospitals.map((h) => {
          const selected = location.candidateHospitalIds.includes(h.id)
          return (
            <label key={h.id} className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selected}
                onChange={() => toggleHospital(h.id)}
                className="mt-0.5 rounded border-slate-300"
              />
              <span className="text-xs text-slate-700">
                <span className="font-medium">{h.shortName}</span>
                {' — '}
                {h.capabilities
                  .map((c) => c.replace(/_/g, ' '))
                  .join(', ')}
              </span>
            </label>
          )
        })}
      </div>
    </div>
  )
}

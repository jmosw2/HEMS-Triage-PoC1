'use client'
import React, { useState } from 'react'
import { ComparisonResult, PathwayResult, TimeComponent } from '@/types/calculations'
import { capabilityLabels } from '@/lib/mock-data/hospitals'
import { Assumptions } from '@/config/assumptions'
import { AssumptionsDrawer } from '@/components/shared/AssumptionsDrawer'

interface Props {
  comparison: ComparisonResult | null
  assumptions: Assumptions
  onAssumptionChange: <K extends keyof Assumptions>(key: K, value: Assumptions[K]) => void
  onAssumptionReset: () => void
}

export function PathwayPanel({ comparison, assumptions, onAssumptionChange, onAssumptionReset }: Props) {
  if (!comparison) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400 text-sm">
        Select candidate hospitals to see pathway comparison
      </div>
    )
  }

  // Pair up ground and HEMS by hospital
  const hospitalIds = [...new Set(comparison.ground.map((g) => g.hospitalId))]

  // Find max time across all pathways for bar scaling
  const allTimes = [
    ...comparison.ground.map((p) => p.breakdown.totalMin),
    ...comparison.hems.map((p) => p.breakdown.totalMin),
  ]
  const maxTime = Math.max(...allTimes, 1)

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-slate-200 bg-white shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Pathway comparison</h2>
          <span className="text-xs text-slate-400">Straight-line distances</span>
        </div>
        <div className="mt-1 text-xs text-slate-500">
          Aircraft → scene: <strong>{comparison.distancesKm.aircraftToScene} km</strong>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto thin-scroll px-3 py-3 space-y-5">

        {/* Skill advance */}
        <SkillAdvanceCard comparison={comparison} />

        {/* Per-hospital comparisons */}
        {hospitalIds.map((hid) => {
          const ground = comparison.ground.find((g) => g.hospitalId === hid)
          const hems = comparison.hems.find((h) => h.hospitalId === hid)
          const saving = comparison.timeSavings.find((s) => s.groundPathwayId === ground?.pathwayId)
          const distKm = comparison.distancesKm.sceneToHospitalMap[hid]

          if (!ground || !hems) return null
          return (
            <HospitalComparison
              key={hid}
              ground={ground}
              hems={hems}
              savingMin={saving?.savingMin ?? null}
              distanceKm={distKm}
              maxTime={maxTime}
            />
          )
        })}

        {/* Assumptions */}
        <div className="pt-2">
          <AssumptionsDrawer
            assumptions={assumptions}
            onChange={onAssumptionChange}
            onReset={onAssumptionReset}
          />
        </div>

      </div>
    </div>
  )
}

// ── Skill advance card ────────────────────────────────────────────────────────

function SkillAdvanceCard({ comparison }: { comparison: ComparisonResult }) {
  const sa = comparison.skillAdvance
  const hasAdvance = sa.advanceMin !== null && sa.advanceMin > 0

  return (
    <div className={`rounded-lg border px-3 py-2 ${hasAdvance ? 'border-blue-200 bg-blue-50' : 'border-slate-200 bg-slate-50'}`}>
      <p className="text-xs font-semibold text-slate-700 mb-1">Critical care skill arrival</p>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="text-slate-500">HEMS CC arrives at scene</p>
          <p className="text-lg font-bold text-blue-700">{sa.hemsSkillArrivalMin} min</p>
          <p className="text-slate-400 font-mono text-xs">{sa.hemsBreakdown.formula}</p>
        </div>
        <div>
          <p className="text-slate-500">Ground CC estimated arrival</p>
          {sa.groundSkillArrivalMin !== null ? (
            <p className="text-lg font-bold text-slate-700">{sa.groundSkillArrivalMin} min</p>
          ) : (
            <p className="text-sm text-slate-400">CC already on scene</p>
          )}
          {sa.advanceMin !== null && (
            <p className={`font-semibold mt-0.5 ${sa.advanceMin > 0 ? 'text-blue-700' : 'text-orange-600'}`}>
              {sa.advanceMin > 0
                ? `HEMS ${sa.advanceMin} min earlier`
                : sa.advanceMin < 0
                  ? `HEMS ${Math.abs(sa.advanceMin)} min later`
                  : 'No difference'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Per-hospital comparison ───────────────────────────────────────────────────

function HospitalComparison({
  ground, hems, savingMin, distanceKm, maxTime,
}: {
  ground: PathwayResult
  hems: PathwayResult
  savingMin: number | null
  distanceKm: number
  maxTime: number
}) {
  const [showDetail, setShowDetail] = useState(false)

  const savingColour =
    savingMin === null ? 'text-slate-500'
    : savingMin > 0 ? 'text-green-700'
    : savingMin < 0 ? 'text-red-600'
    : 'text-slate-500'

  const caps = ground.hospitalCapabilities
    .map((c) => capabilityLabels[c] ?? c)
    .join(' · ')

  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
      {/* Hospital header */}
      <div className="px-3 py-2 bg-slate-50 border-b border-slate-200">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-slate-800">{ground.hospitalName}</p>
            <p className="text-xs text-slate-500">{caps}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-slate-400">{distanceKm} km (straight-line)</p>
            {savingMin !== null && (
              <p className={`text-sm font-bold ${savingColour}`}>
                {savingMin > 0
                  ? `HEMS saves ${savingMin} min`
                  : savingMin < 0
                    ? `Ground saves ${Math.abs(savingMin)} min`
                    : 'Equal time'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Timeline bars */}
      <div className="px-3 py-3 space-y-2">
        <PathwayBar pathway={ground} maxTime={maxTime} colour="bg-slate-400" />
        {hems.feasible ? (
          <PathwayBar pathway={hems} maxTime={maxTime} colour="bg-blue-500" />
        ) : (
          <div className="text-xs text-red-500 py-1">
            HEMS unavailable: {hems.infeasibilityReason}
          </div>
        )}
      </div>

      {/* Detail toggle */}
      <div className="px-3 pb-2">
        <button
          onClick={() => setShowDetail((s) => !s)}
          className="text-xs text-slate-500 hover:text-slate-700"
        >
          {showDetail ? '▲ Hide breakdown' : '▼ Show time breakdown'}
        </button>
        {showDetail && (
          <div className="mt-2 grid grid-cols-2 gap-3">
            <ComponentList pathway={ground} />
            {hems.feasible && <ComponentList pathway={hems} />}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Timeline bar ──────────────────────────────────────────────────────────────

function PathwayBar({
  pathway, maxTime, colour,
}: {
  pathway: PathwayResult
  maxTime: number
  colour: string
}) {
  const pct = Math.min((pathway.breakdown.totalMin / maxTime) * 100, 100)

  // Segment widths proportional to each component
  const total = pathway.breakdown.totalMin || 1

  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between text-xs">
        <span className={`font-medium ${pathway.transport === 'hems' ? 'text-blue-700' : 'text-slate-600'}`}>
          {pathway.label}
        </span>
        <span className="font-bold text-slate-800">{pathway.breakdown.totalMin} min</span>
      </div>
      {/* Segmented bar */}
      <div className="h-5 w-full rounded overflow-hidden flex bg-slate-100">
        {pathway.breakdown.components.map((c, i) => {
          const segPct = (c.valueMin / total) * pct
          return (
            <div
              key={i}
              title={`${c.name}: ${c.valueMin} min${c.isDefault ? ' (default)' : ''}`}
              style={{ width: `${segPct}%` }}
              className={`h-full ${colour} ${i % 2 === 1 ? 'opacity-75' : ''} ${c.isDefault ? 'opacity-60' : ''} transition-all`}
            />
          )
        })}
      </div>
      {/* Segment labels */}
      <div className="flex gap-2 flex-wrap mt-0.5">
        {pathway.breakdown.components.map((c, i) => (
          <span key={i} className="text-xs text-slate-500">
            {c.name}: <span className={c.isDefault ? 'text-slate-400 italic' : 'font-medium text-slate-700'}>
              {c.valueMin} min{c.isDefault ? '*' : ''}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

// ── Component detail list ─────────────────────────────────────────────────────

function ComponentList({ pathway }: { pathway: PathwayResult }) {
  return (
    <div className="text-xs space-y-1">
      <p className={`font-semibold ${pathway.transport === 'hems' ? 'text-blue-700' : 'text-slate-600'}`}>
        {pathway.label}
      </p>
      {pathway.breakdown.components.map((c, i) => (
        <div key={i} className={c.isDefault ? 'text-slate-400' : 'text-slate-700'}>
          <div className="flex justify-between">
            <span>{c.name}{c.isDefault ? ' *' : ''}</span>
            <span className="font-medium ml-2">{c.valueMin} min</span>
          </div>
          {c.formula && (
            <div className="font-mono text-slate-300 text-xs">{c.formula}</div>
          )}
        </div>
      ))}
      <div className="border-t border-slate-200 pt-1 flex justify-between font-semibold">
        <span>Total</span>
        <span>{pathway.breakdown.totalMin} min</span>
      </div>
      <p className="font-mono text-slate-300 text-xs break-all">{pathway.breakdown.formula}</p>
    </div>
  )
}

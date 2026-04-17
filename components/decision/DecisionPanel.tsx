'use client'
import React, { useState } from 'react'
import { RecommendationOutput, BenefitMechanism } from '@/types/recommendation'
import { ComparisonResult, News2Result } from '@/types/calculations'
import { CaseInput } from '@/types/case'

interface Props {
  recommendation: RecommendationOutput | null
  comparison: ComparisonResult | null
  news2: News2Result
  activeCase: CaseInput
}

export function DecisionPanel({ recommendation, comparison, news2, activeCase }: Props) {
  if (!recommendation || !comparison) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400 text-sm px-4 text-center">
        Complete case entry and select hospitals to see decision support output
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-slate-200 bg-white shrink-0">
        <h2 className="text-sm font-bold text-slate-800">Decision support</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Supports — does not replace — clinician judgement
        </p>
      </div>

      <div className="flex-1 overflow-y-auto thin-scroll px-3 py-3 space-y-3">

        {/* Recommendation band */}
        <RecommendationBandCard recommendation={recommendation} />

        {/* Benefit mechanisms */}
        {recommendation.benefitMechanisms.length > 0 && (
          <MechanismsCard mechanisms={recommendation.benefitMechanisms} />
        )}

        {/* Clinical need */}
        <NeedCard recommendation={recommendation} />

        {/* Logistic benefit */}
        <LogisticCard recommendation={recommendation} />

        {/* Supporting reasons */}
        <ReasonsCard recommendation={recommendation} />

        {/* Uncertainties */}
        <UncertaintiesCard recommendation={recommendation} />

        {/* Calculation details */}
        <CalculationDetails recommendation={recommendation} comparison={comparison} news2={news2} activeCase={activeCase} />

      </div>
    </div>
  )
}

// ── Recommendation band ───────────────────────────────────────────────────────

function RecommendationBandCard({ recommendation }: { recommendation: RecommendationOutput }) {
  const textColour = recommendation.band === 'insufficient' || recommendation.band === 'equipoise'
    ? 'text-white'
    : 'text-white'

  return (
    <div className={`rounded-lg px-4 py-3 ${recommendation.colour} ${textColour}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80 mb-0.5">
        Recommendation
      </p>
      <p className="text-lg font-bold leading-tight">{recommendation.label}</p>
      <div className="mt-2 flex gap-3 text-xs opacity-90">
        <span>
          Clinical need:{' '}
          <strong className="capitalize">{recommendation.clinicalNeed.level}</strong>
        </span>
        <span>
          Logistic benefit:{' '}
          <strong className="capitalize">{recommendation.logisticBenefit.level}</strong>
        </span>
      </div>
    </div>
  )
}

// ── Benefit mechanisms ────────────────────────────────────────────────────────

const MECHANISM_LABELS: Record<BenefitMechanism, { label: string; desc: string; icon: string }> = {
  skill_to_scene: { label: 'Skill to scene', desc: 'HEMS brings critical care earlier than ground alternatives', icon: '🚁' },
  destination: { label: 'Destination', desc: 'HEMS reduces time to appropriate or definitive hospital', icon: '🏥' },
  access: { label: 'Access', desc: 'HEMS solves geography or access problem ground cannot efficiently solve', icon: '⛰' },
}

function MechanismsCard({ mechanisms }: { mechanisms: BenefitMechanism[] }) {
  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2">
      <p className="text-xs font-semibold text-blue-800 mb-1.5">Potential benefit mechanisms</p>
      <div className="space-y-1">
        {mechanisms.map((m) => {
          const meta = MECHANISM_LABELS[m]
          return (
            <div key={m} className="flex items-start gap-2">
              <span className="text-sm">{meta.icon}</span>
              <div>
                <p className="text-xs font-semibold text-blue-800">{meta.label}</p>
                <p className="text-xs text-blue-700">{meta.desc}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Clinical need card ────────────────────────────────────────────────────────

function NeedCard({ recommendation }: { recommendation: RecommendationOutput }) {
  const cn = recommendation.clinicalNeed
  const levelColour =
    cn.level === 'high' ? 'border-red-300 bg-red-50'
    : cn.level === 'medium' ? 'border-amber-300 bg-amber-50'
    : 'border-slate-200 bg-slate-50'

  return (
    <div className={`rounded-lg border px-3 py-2 ${levelColour}`}>
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-semibold text-slate-700">Clinical need</p>
        <span className={`text-xs font-bold uppercase px-1.5 py-0.5 rounded ${
          cn.level === 'high' ? 'bg-red-600 text-white'
          : cn.level === 'medium' ? 'bg-amber-500 text-white'
          : 'bg-slate-300 text-slate-700'
        }`}>{cn.level}</span>
      </div>
      {cn.news2Score !== null && (
        <p className="text-xs text-slate-600 mb-1">
          NEWS2: <strong>{cn.news2Score}</strong> ({cn.news2Category} risk)
        </p>
      )}
      <ul className="space-y-0.5">
        {cn.drivers.map((d, i) => (
          <li key={i} className="text-xs text-slate-700 flex items-start gap-1">
            <span className="text-slate-400 mt-0.5">•</span>
            <span>{d}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Logistic benefit card ─────────────────────────────────────────────────────

function LogisticCard({ recommendation }: { recommendation: RecommendationOutput }) {
  const lb = recommendation.logisticBenefit
  const levelColour =
    lb.level === 'strong' ? 'border-green-300 bg-green-50'
    : lb.level === 'moderate' ? 'border-blue-200 bg-blue-50'
    : lb.level === 'marginal' ? 'border-slate-200 bg-slate-50'
    : 'border-orange-200 bg-orange-50'

  return (
    <div className={`rounded-lg border px-3 py-2 ${levelColour}`}>
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-semibold text-slate-700">Logistic benefit</p>
        <span className={`text-xs font-bold uppercase px-1.5 py-0.5 rounded ${
          lb.level === 'strong' ? 'bg-green-600 text-white'
          : lb.level === 'moderate' ? 'bg-blue-600 text-white'
          : lb.level === 'marginal' ? 'bg-slate-400 text-white'
          : 'bg-orange-500 text-white'
        }`}>{lb.level}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs mb-1">
        {lb.bestTimeSavingMin !== null && (
          <div>
            <p className="text-slate-500">Best time saving</p>
            <p className={`font-bold text-base ${lb.bestTimeSavingMin > 0 ? 'text-green-700' : 'text-red-600'}`}>
              {lb.bestTimeSavingMin > 0 ? `+${lb.bestTimeSavingMin}` : lb.bestTimeSavingMin} min
            </p>
          </div>
        )}
        {lb.skillAdvanceMin !== null && (
          <div>
            <p className="text-slate-500">Skill advance</p>
            <p className={`font-bold text-base ${lb.skillAdvanceMin > 0 ? 'text-blue-700' : 'text-orange-600'}`}>
              {lb.skillAdvanceMin > 0 ? `+${lb.skillAdvanceMin}` : lb.skillAdvanceMin} min
            </p>
          </div>
        )}
      </div>
      <ul className="space-y-0.5">
        {lb.drivers.map((d, i) => (
          <li key={i} className="text-xs text-slate-700 flex items-start gap-1">
            <span className="text-slate-400 mt-0.5">•</span>
            <span>{d}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Supporting reasons ────────────────────────────────────────────────────────

function ReasonsCard({ recommendation }: { recommendation: RecommendationOutput }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
      <p className="text-xs font-semibold text-slate-700 mb-1">Why this result?</p>
      <ul className="space-y-0.5">
        {recommendation.supportingReasons.map((r, i) => (
          <li key={i} className="text-xs text-slate-600 flex items-start gap-1">
            <span className="text-slate-300 mt-0.5">→</span>
            <span>{r}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Uncertainties ─────────────────────────────────────────────────────────────

function UncertaintiesCard({ recommendation }: { recommendation: RecommendationOutput }) {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
      <p className="text-xs font-semibold text-amber-800 mb-1">Uncertainties &amp; limitations</p>
      <ul className="space-y-0.5">
        {recommendation.uncertainties.map((u, i) => (
          <li key={i} className="text-xs text-amber-800 flex items-start gap-1">
            <span className="mt-0.5">⚠</span>
            <span>{u}</span>
          </li>
        ))}
      </ul>
      {recommendation.defaultsUsed.length > 0 && (
        <div className="mt-2 pt-2 border-t border-amber-200">
          <p className="text-xs font-semibold text-amber-700 mb-0.5">
            Defaulted values (* in timeline)
          </p>
          <ul className="space-y-0.5">
            {[...new Set(recommendation.defaultsUsed)].map((d, i) => (
              <li key={i} className="text-xs text-amber-700 flex items-start gap-1">
                <span className="mt-0.5 opacity-60">*</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// ── Calculation details ───────────────────────────────────────────────────────

function CalculationDetails({
  recommendation, comparison, news2, activeCase,
}: {
  recommendation: RecommendationOutput
  comparison: ComparisonResult
  news2: News2Result
  activeCase: CaseInput
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
      <button
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <span>Calculation details</span>
        <span className="text-slate-400">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-3 pb-3 space-y-4 border-t border-slate-100">

          {/* Distances */}
          <Section title="Distances (Haversine straight-line)">
            <Row label="Aircraft → scene" value={`${comparison.distancesKm.aircraftToScene} km`} />
            {Object.entries(comparison.distancesKm.sceneToHospitalMap).map(([hid, km]) => (
              <Row key={hid} label={`Scene → ${hid.replace(/_/g, ' ')}`} value={`${km} km`} />
            ))}
          </Section>

          {/* NEWS2 */}
          <Section title="NEWS2 calculation">
            <Row label="Score" value={news2.score !== null ? String(news2.score) : 'Incomplete'} />
            <Row label="Risk category" value={news2.riskCategory ?? '—'} />
            {news2.breakdown.map((b) => (
              <Row key={b.parameter} label={b.parameter} value={`${b.value} → ${b.points} pts`} mono />
            ))}
            {news2.fieldsMissing.length > 0 && (
              <Row label="Missing fields" value={news2.fieldsMissing.join(', ')} />
            )}
          </Section>

          {/* All pathway formulas */}
          <Section title="Pathway formulas">
            {[...comparison.ground, ...comparison.hems].map((p) => (
              <div key={p.pathwayId} className="mb-2">
                <p className="text-xs font-semibold text-slate-700">{p.label}</p>
                <p className="text-xs font-mono text-slate-500 break-all">{p.breakdown.formula}</p>
              </div>
            ))}
          </Section>

          {/* Skill advance */}
          <Section title="Skill advance formula">
            <p className="text-xs font-mono text-slate-500 break-all">
              {comparison.skillAdvance.hemsBreakdown.formula}
            </p>
            {comparison.skillAdvance.groundSkillArrivalMin !== null && (
              <Row
                label="Ground CC estimated arrival"
                value={`${comparison.skillAdvance.groundSkillArrivalMin} min (default)`}
              />
            )}
            {comparison.skillAdvance.advanceMin !== null && (
              <Row
                label="Skill advance = ground_CC_time − HEMS_skill_time"
                value={`${comparison.skillAdvance.advanceMin} min`}
                mono
              />
            )}
          </Section>

          {/* Recommendation matrix entry */}
          <Section title="Recommendation band logic">
            <Row label="Clinical need" value={recommendation.clinicalNeed.level} />
            <Row label="Logistic benefit" value={recommendation.logisticBenefit.level} />
            <Row label="Matrix result" value={recommendation.band.replace(/_/g, ' ')} />
            <p className="text-xs text-slate-400 mt-1">
              Band = BAND_MATRIX[clinicalNeed.level][logisticBenefit.level] — see lib/recommendation/band.ts
            </p>
          </Section>

          {/* Raw inputs summary */}
          <Section title="Key inputs used">
            <Row label="Scene location" value={activeCase.location.sceneLocationId} />
            <Row label="Aircraft base" value={activeCase.location.aircraftBaseId} />
            <Row label="Case type" value={activeCase.patient.caseType} />
            <Row label="Highest skill on scene" value={activeCase.resources.highestSkillOnScene} />
            <Row label="Candidate hospitals" value={activeCase.location.candidateHospitalIds.join(', ')} />
          </Section>

        </div>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="pt-2">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{title}</p>
      <div className="space-y-0.5">{children}</div>
    </div>
  )
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-2 text-xs">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span className={`text-right ${mono ? 'font-mono text-slate-600' : 'font-medium text-slate-700'}`}>
        {value}
      </span>
    </div>
  )
}

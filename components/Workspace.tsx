'use client'
// components/Workspace.tsx
// Top-level client component. Owns all state via useWorkspace.
// Renders the three-panel layout and wires state down to each panel.

import React from 'react'
import { useWorkspace } from '@/lib/useWorkspace'
import { DisclaimerBanner } from '@/components/layout/DisclaimerBanner'
import { CaseEntryPanel } from '@/components/case-entry/CaseEntryPanel'
import { PathwayPanel } from '@/components/pathway/PathwayPanel'
import { DecisionPanel } from '@/components/decision/DecisionPanel'

export function Workspace() {
  const ws = useWorkspace()

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top bar */}
      <header className="bg-slate-900 text-white px-4 py-2 flex items-center gap-3 shrink-0 z-10">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold tracking-tight">HEMS Dispatch</span>
          <span className="text-xs text-slate-400 font-normal">Decision Support</span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-slate-500 italic">Proof of concept — not for clinical use</span>
        </div>
      </header>

      {/* Disclaimer */}
      <DisclaimerBanner />

      {/* Three-panel layout */}
      <div className="flex-1 flex overflow-hidden">

        {/* Panel 1: Case entry — fixed width, scrollable */}
        <aside className="w-80 shrink-0 border-r border-slate-200 bg-white flex flex-col overflow-hidden">
          <CaseEntryPanel
            activeCase={ws.activeCase}
            news2={ws.news2}
            hospitals={ws.hospitals}
            aircraftBases={ws.aircraftBases}
            onUpdate={ws.updateCase}
            onLoadDemo={ws.loadDemoCase}
          />
        </aside>

        {/* Panel 2: Pathway comparison — flexible, scrollable */}
        <main className="flex-1 border-r border-slate-200 bg-slate-50 flex flex-col overflow-hidden min-w-0">
          <PathwayPanel
            comparison={ws.comparison}
            assumptions={ws.assumptions}
            onAssumptionChange={ws.updateAssumption}
            onAssumptionReset={ws.resetAssumptions}
          />
        </main>

        {/* Panel 3: Decision summary — fixed width, scrollable */}
        <aside className="w-96 shrink-0 bg-white flex flex-col overflow-hidden">
          <DecisionPanel
            recommendation={ws.recommendation}
            comparison={ws.comparison}
            news2={ws.news2}
            activeCase={ws.activeCase}
          />
        </aside>

      </div>
    </div>
  )
}

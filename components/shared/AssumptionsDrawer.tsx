'use client'
import React, { useState } from 'react'
import { Assumptions, assumptionMeta } from '@/config/assumptions'

interface Props {
  assumptions: Assumptions
  onChange: <K extends keyof Assumptions>(key: K, value: Assumptions[K]) => void
  onReset: () => void
}

export function AssumptionsDrawer({ assumptions, onChange, onReset }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 transition-colors"
      >
        <span className="text-base leading-none">{open ? '▾' : '▸'}</span>
        Edit assumptions
      </button>

      {open && (
        <div className="mt-2 border border-slate-200 rounded-lg bg-white p-3 space-y-2">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-semibold text-slate-600">Default assumptions</p>
            <button
              onClick={onReset}
              className="text-xs text-blue-600 hover:underline"
            >
              Reset to defaults
            </button>
          </div>
          {(Object.keys(assumptions) as (keyof Assumptions)[]).map((key) => {
            const meta = assumptionMeta[key]
            return (
              <div key={key} className="grid grid-cols-[1fr_auto_auto] gap-2 items-center">
                <div>
                  <p className="text-xs font-medium text-slate-700">{meta.label}</p>
                  <p className="text-xs text-slate-400">{meta.description}</p>
                </div>
                <input
                  type="number"
                  value={assumptions[key]}
                  onChange={(e) =>
                    onChange(key, parseFloat(e.target.value) as Assumptions[typeof key])
                  }
                  className="w-20 rounded border border-slate-300 bg-slate-50 px-2 py-0.5 text-xs text-right focus:border-blue-500 focus:outline-none"
                  step={key === 'lightsSirensModifier' ? 0.05 : 1}
                />
                <span className="text-xs text-slate-400 w-10">{meta.unit}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

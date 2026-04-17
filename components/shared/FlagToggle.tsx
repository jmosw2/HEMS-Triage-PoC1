'use client'
import React from 'react'

interface Props {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
  highlight?: 'red' | 'amber' | 'none'
}

export function FlagToggle({ label, checked, onChange, highlight = 'none' }: Props) {
  const accentClass = checked
    ? highlight === 'red'
      ? 'bg-red-600'
      : highlight === 'amber'
        ? 'bg-amber-500'
        : 'bg-blue-600'
    : 'bg-slate-300'

  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <button
        role="switch"
        aria-checked={checked}
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-4 w-8 items-center rounded-full transition-colors ${accentClass}`}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4' : 'translate-x-0.5'}`}
        />
      </button>
      <span className={`text-xs ${checked && highlight === 'red' ? 'text-red-700 font-semibold' : checked && highlight === 'amber' ? 'text-amber-700 font-medium' : 'text-slate-700'}`}>
        {label}
      </span>
    </label>
  )
}

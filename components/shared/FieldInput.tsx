'use client'
import React from 'react'

interface Props {
  label: string
  id: string
  type?: 'text' | 'number'
  value: string | number | undefined
  onChange: (v: string) => void
  placeholder?: string
  unit?: string
  hint?: string
  min?: number
  max?: number
}

export function FieldInput({
  label, id, type = 'text', value, onChange, placeholder, unit, hint, min, max,
}: Props) {
  return (
    <div className="space-y-0.5">
      <label htmlFor={id} className="block text-xs font-medium text-slate-600">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <input
          id={id}
          type={type}
          value={value ?? ''}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="block w-full rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
        />
        {unit && <span className="text-xs text-slate-500 whitespace-nowrap">{unit}</span>}
      </div>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  )
}

'use client'
import React from 'react'

export function DisclaimerBanner() {
  return (
    <div className="bg-amber-50 border-b border-amber-300 px-4 py-2 flex items-center gap-3">
      <span className="text-amber-700 font-bold text-xs uppercase tracking-wide shrink-0">
        Proof of concept
      </span>
      <p className="text-xs text-amber-800">
        This tool is{' '}
        <strong>decision support only</strong> — it does not replace clinician
        judgement. Outputs are based on configurable assumptions and estimated
        timings. Not validated for clinical use. Do not use for real dispatch
        decisions.
      </p>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'

const SIZE_MAP = {
  xs: 'w-3 h-3',
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
}

export function Spinner({ size = 'sm', className = '' }) {
  return (
    <svg
      className={`animate-spin shrink-0 ${SIZE_MAP[size] || SIZE_MAP.sm} ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-85"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V1C5.925 1 1 5.925 1 12h3z"
      />
    </svg>
  )
}

export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`bg-surface-subtle rounded-[6px] animate-pulse ${className}`}
    />
  )
}

export function TopLoadingBar({ active }) {
  if (!active) return null
  return (
    <div
      role="progressbar"
      aria-label="กำลังดำเนินการ"
      aria-busy="true"
      className="fixed top-0 inset-x-0 z-[60] h-[2.5px] bg-primary/15 overflow-hidden pointer-events-none"
    >
      <div className="h-full w-full bg-primary loading-bar-indeterminate" />
    </div>
  )
}

export function WakeUpNotice({
  active = true,
  delayMs = 3000,
  message = 'กำลังปลุกเซิร์ฟเวอร์ กรุณารอสักครู่...',
  className = '',
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => setVisible(true), delayMs)
    return () => {
      clearTimeout(timer)
      setVisible(false)
    }
  }, [active, delayMs])

  if (!active || !visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] border border-outline bg-surface-panel text-xs text-on-surface-body shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${className}`}
    >
      <Spinner size="xs" className="text-primary" />
      <span>{message}</span>
    </div>
  )
}

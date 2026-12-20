"use client"

import { useEffect } from "react"

export interface ToastProps {
  open: boolean
  message: string
  actionLabel?: string
  onAction?: () => void
  onClose: () => void
  durationMs?: number
}

export function Toast({
  open,
  message,
  actionLabel,
  onAction,
  onClose,
  durationMs = 4000,
}: ToastProps) {
  useEffect(() => {
    if (!open) return
    const timer = setTimeout(onClose, durationMs)
    return () => clearTimeout(timer)
  }, [open, durationMs, onClose])

  if (!open) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-3 rounded-full bg-[rgba(12,12,14,0.92)] backdrop-blur-md border border-[rgba(255,255,255,0.16)] px-5 py-2.5 text-[13px] text-[#ffffff] argus-alert-enter max-w-[calc(100vw-24px)]"
    >
      <span>{message}</span>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="text-[#a78bff] hover:text-[#ffffff] font-semibold uppercase tracking-[0.025em] text-[12px] px-2 py-1 rounded-full transition-colors"
        >
          {actionLabel}
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="text-[#9a9a9a] hover:text-[#ffffff] text-[13px] px-1.5 py-0.5 rounded-full transition-colors"
      >
        ×
      </button>
    </div>
  )
}

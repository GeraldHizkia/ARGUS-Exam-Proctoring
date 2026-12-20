"use client"

import * as React from "react"

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
  maxWidthClass?: string
  "data-testid"?: string
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = "max-w-md",
  "data-testid": testId,
}: DialogProps) {
  const titleId = React.useId()
  const descId = React.useId()

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      data-testid={testId}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.72)] p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={`w-full ${maxWidthClass} rounded-[24px] bg-[rgba(255,255,255,0.03)] backdrop-blur-[24px] border border-[rgba(255,255,255,0.16)] p-6 sm:p-[30px] text-[#ffffff]`}
      >
        <div className="mb-6">
          <h2
            id={titleId}
            className="text-[27px] font-normal leading-[1.15] tracking-[-0.02em] text-[#ffffff]"
          >
            {title}
          </h2>
          {description && (
            <p id={descId} className="mt-2 text-[15px] font-light text-[#bdbdbd]">
              {description}
            </p>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}

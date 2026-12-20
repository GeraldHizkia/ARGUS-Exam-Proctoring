import * as React from "react"
import { BRAND_NAME } from "@/src/lib/brand"

export interface LogoProps {
  name?: string
  size?: "sm" | "md"
  className?: string
}

export function Logo({ name = BRAND_NAME, size = "md", className = "" }: LogoProps) {
  const iconSize = size === "sm" ? 18 : 22
  const id = React.useId()

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`argus-logo-${id}`} x1="3" y1="20" x2="21" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8052ff" />
            <stop offset="100%" stopColor="#15846e" />
          </linearGradient>
        </defs>
        <path
          d="M12 3.2L21 19.5H3L12 3.2Z"
          stroke={`url(#argus-logo-${id})`}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="13.8" r="1.9" fill="#ffffff" />
      </svg>
      <span className="text-[14px] font-semibold uppercase tracking-[0.025em] leading-[1.2] text-[#ffffff]">
        {name}
      </span>
    </span>
  )
}

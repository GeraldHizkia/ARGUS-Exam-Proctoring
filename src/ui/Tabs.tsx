"use client"

import Link from "next/link"

export interface NavTabItem {
  id: string
  label: string
  href?: string
  active: boolean
  onClick?: () => void
}

export interface TabsProps {
  items: NavTabItem[]
  ariaLabel?: string
  className?: string
}

export function Tabs({ items, ariaLabel = "Primary sections", className = "" }: TabsProps) {
  return (
    <nav aria-label={ariaLabel} className={`flex items-center gap-6 ${className}`.trim()}>
      {items.map((item) => {
        const content = (
          <span className="relative inline-flex flex-col items-center py-2">
            <span
              className={`text-[14px] font-semibold uppercase tracking-[0.025em] leading-[1.2] transition-colors duration-[120ms] ${
                item.active ? "text-[#ffffff]" : "text-[#9a9a9a] hover:text-[#ffffff]"
              }`}
            >
              {item.label}
            </span>
            {item.active && (
              <svg
                width={8}
                height={5}
                viewBox="0 0 8 5"
                fill="none"
                aria-hidden="true"
                className="absolute -bottom-0.5 text-[#8052ff]"
              >
                <path d="M4 0L8 5H0L4 0Z" fill="currentColor" />
              </svg>
            )}
          </span>
        )

        if (item.href) {
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className="min-h-[44px] inline-flex items-center"
            >
              {content}
            </Link>
          )
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            aria-current={item.active ? "page" : undefined}
            className="min-h-[44px] inline-flex items-center"
          >
            {content}
          </button>
        )
      })}
    </nav>
  )
}

"use client"

import * as React from "react"

export interface AccordionItem {
  id: string
  question: string
  answer: string
}

export interface AccordionProps {
  items: AccordionItem[]
  className?: string
}

export function Accordion({ items, className = "" }: AccordionProps) {
  const [openId, setOpenId] = React.useState<string | null>(items[0]?.id ?? null)

  return (
    <div className={`divide-y divide-[rgba(255,255,255,0.08)] border-y border-[rgba(255,255,255,0.08)] ${className}`.trim()}>
      {items.map((item) => {
        const isOpen = openId === item.id
        const panelId = `accordion-panel-${item.id}`
        const btnId = `accordion-btn-${item.id}`

        return (
          <div key={item.id}>
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full min-h-[56px] py-5 flex items-center justify-between gap-6 text-left text-[20px] sm:text-[24px] font-normal leading-[1.25] tracking-[-0.02em] text-[#ffffff] hover:text-[#a78bff] transition-colors duration-[120ms]"
              >
                <span>{item.question}</span>
                <svg
                  width={14}
                  height={14}
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  className={`shrink-0 transition-transform duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                    isOpen ? "rotate-90 text-[#8052ff]" : "text-[#9a9a9a]"
                  }`}
                >
                  <path
                    d="M5 2.5L12.5 8L5 13.5V2.5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              hidden={!isOpen}
              className="pb-6 pr-8 text-[18px] font-extralight leading-[1.55] text-[#bdbdbd] max-w-[62ch]"
            >
              {item.answer}
            </div>
          </div>
        )
      })}
    </div>
  )
}

"use client"

import Link from "next/link"
import { Button, Logo, Tabs } from "@/src/ui"
import { CANONICAL_COPY } from "@/src/lib/brand"

export function HistoryShell() {
  return (
    <header className="w-full border-b border-[rgba(255,255,255,0.08)] bg-[#000000]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 min-h-[56px] py-2 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="min-h-[44px] inline-flex items-center rounded-full px-1">
            <Logo />
          </Link>
          <Tabs
            items={[
              { id: "monitor", label: "Monitor", href: "/monitor", active: false },
              { id: "history", label: "History", href: "/history", active: true },
            ]}
          />
        </div>

        <Button variant="outline" href="/monitor">
          {CANONICAL_COPY.primaryCta}
        </Button>
      </div>
    </header>
  )
}

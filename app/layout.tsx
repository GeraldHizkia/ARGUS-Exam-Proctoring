import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { BRAND_NAME, PRODUCT_DESCRIPTOR } from "@/src/lib/brand"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: `${BRAND_NAME} | ${PRODUCT_DESCRIPTOR}`,
  description:
    "Offline AI exam proctoring in your browser. Notices phones, gadgets, wandering heads, and extra faces, then hands evidence to a human reviewer.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[#000000] text-[#ffffff] font-sans antialiased">
        {children}
      </body>
    </html>
  )
}

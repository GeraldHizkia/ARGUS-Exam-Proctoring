import { ImageResponse } from "next/og"
import { BRAND_NAME, CANONICAL_COPY } from "@/src/lib/brand"

export const alt = `${BRAND_NAME} | ${CANONICAL_COPY.heroHeadline}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#000000",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: 22,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M12 3L21 19H3L12 3Z" stroke="#8052ff" strokeWidth="2" />
            <circle cx="12" cy="14" r="2" fill="#ffffff" />
          </svg>
          <span>{BRAND_NAME}</span>
        </div>
        <div style={{ fontSize: 78, lineHeight: 1.02, letterSpacing: "-0.04em", maxWidth: "820px" }}>
          {CANONICAL_COPY.heroHeadline}
        </div>
        <div style={{ fontSize: 24, color: "#9a9a9a" }}>
          {CANONICAL_COPY.privacyHeadline}
        </div>
      </div>
    ),
    { ...size },
  )
}

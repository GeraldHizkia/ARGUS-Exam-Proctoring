export interface ArcGaugeProps {
  angleDeg: number
  thresholdDeg?: number
  maxDeg?: number
  className?: string
}

export function ArcGauge({
  angleDeg,
  thresholdDeg = 12,
  maxDeg = 45,
  className = "",
}: ArcGaugeProps) {
  const clamped = Math.max(-maxDeg, Math.min(maxDeg, angleDeg))
  const needleRotation = (clamped / maxDeg) * 75
  const isCritical = Math.abs(angleDeg) > maxDeg * 0.72
  const isCaution = !isCritical && Math.abs(angleDeg) > thresholdDeg
  const needleColor = isCritical ? "#ff3b4e" : isCaution ? "#ffb829" : "#2fd4a7"

  return (
    <svg
      width={72}
      height={42}
      viewBox="0 0 72 42"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      {/* Safe central arc */}
      <path
        d="M 10 36 A 26 26 0 0 1 62 36"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Left caution zone */}
      <path
        d="M 10 36 A 26 26 0 0 1 17.6 17.6"
        stroke="#ffb829"
        strokeOpacity="0.6"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Right caution zone */}
      <path
        d="M 54.4 17.6 A 26 26 0 0 1 62 36"
        stroke="#ffb829"
        strokeOpacity="0.6"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Outer critical tips */}
      <path
        d="M 10 36 A 26 26 0 0 1 12.2 26"
        stroke="#ff3b4e"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M 59.8 26 A 26 26 0 0 1 62 36"
        stroke="#ff3b4e"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Rotating triangle needle */}
      <g
        transform={`translate(36 36) rotate(${needleRotation})`}
        style={{ transition: "transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)" }}
      >
        <path d="M 0 -22 L 3.4 -11 L -3.4 -11 Z" fill={needleColor} />
        <circle cx="0" cy="0" r="2.5" fill={needleColor} />
      </g>
    </svg>
  )
}

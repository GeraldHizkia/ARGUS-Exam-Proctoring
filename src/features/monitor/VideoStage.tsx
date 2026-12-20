"use client"

import * as React from "react"
import { Camera } from "lucide-react"
import { ArcGauge, Button, Chip, InkPanel, type HaloTone } from "@/src/ui"
import type { ProctorActions, ProctorSnapshot } from "@/src/proctor/types"

export interface VideoStageProps {
  snapshot: ProctorSnapshot
  actions: ProctorActions
  videoRef: React.RefObject<HTMLVideoElement | null>
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  onCapture?: () => void
  isDemo?: boolean
}

export function VideoStage({
  snapshot,
  actions,
  videoRef,
  canvasRef,
  onCapture,
  isDemo = false,
}: VideoStageProps) {
  const halo: HaloTone = !snapshot.monitoring
    ? "none"
    : snapshot.overallStatus === "cheating"
      ? "critical"
      : snapshot.overallStatus === "suspicious"
        ? "caution"
        : "safe"

  const bracketColor =
    snapshot.overallStatus === "cheating"
      ? "rgba(255, 59, 78, 0.90)"
      : snapshot.overallStatus === "suspicious"
        ? "rgba(255, 184, 41, 0.90)"
        : "rgba(255, 255, 255, 0.40)"

  const headColor =
    !snapshot.headPose
      ? "#9a9a9a"
      : snapshot.headPose.position === "normal"
        ? "#2fd4a7"
        : snapshot.overallStatus === "cheating"
          ? "#ff3b4e"
          : "#ffb829"

  const peopleTone =
    snapshot.people === 1 ? "safe" : snapshot.people > 1 ? "critical" : "caution"

  const peopleText =
    snapshot.people === 0
      ? "0 People (No face)"
      : snapshot.people === 1
        ? "1 Person"
        : `${snapshot.people} People`

  return (
    <InkPanel halo={halo} padding="none" className="relative bg-[#000000]">
      <div className="relative aspect-video w-full bg-[#000000]">
        {isDemo ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[#000000]">
            <div className="text-center px-6">
              <p className="text-[13px] font-medium uppercase tracking-[0.04em] text-[#9a9a9a]">
                Simulated Camera Feed
              </p>
              <p className="mt-2 text-[15px] font-light text-[#bdbdbd] max-w-[44ch]">
                Scripted live preview of the Argus instrument state cycle. No webcam permission requested.
              </p>
            </div>
          </div>
        ) : (
          <video
            ref={videoRef}
            data-testid="f-07-camera-feed"
            className="w-full h-full object-cover"
            width={1280}
            height={720}
            autoPlay
            playsInline
            muted
          />
        )}

        <canvas
          ref={canvasRef}
          data-testid="f-11-detection-canvas"
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Viewfinder corner brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[14px] left-[14px] w-[18px] h-[18px] transition-colors duration-[400ms]"
          style={{ borderTop: `1.5px solid ${bracketColor}`, borderLeft: `1.5px solid ${bracketColor}` }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[14px] right-[14px] w-[18px] h-[18px] transition-colors duration-[400ms]"
          style={{ borderTop: `1.5px solid ${bracketColor}`, borderRight: `1.5px solid ${bracketColor}` }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[14px] left-[14px] w-[18px] h-[18px] transition-colors duration-[400ms]"
          style={{ borderBottom: `1.5px solid ${bracketColor}`, borderLeft: `1.5px solid ${bracketColor}` }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[14px] right-[14px] w-[18px] h-[18px] transition-colors duration-[400ms]"
          style={{ borderBottom: `1.5px solid ${bracketColor}`, borderRight: `1.5px solid ${bracketColor}` }}
        />

        {/* Critical edge vignette pulse */}
        {snapshot.monitoring && snapshot.overallStatus === "cheating" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 argus-critical-vignette"
            style={{
              boxShadow: "inset 0 0 80px rgba(255, 59, 78, 0.85)",
            }}
          />
        )}

        {/* Top-left live badge */}
        <div
          data-testid="f-08-live-badge"
          role="status"
          className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-[rgba(0,0,0,0.72)] backdrop-blur-md border border-[rgba(255,255,255,0.12)] px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.025em]"
        >
          {snapshot.monitoring ? (
            <span className="inline-flex items-center gap-2 text-[#2fd4a7]">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#2fd4a7] argus-live-dot" />
              LIVE MONITORING
            </span>
          ) : (
            <span className="text-[#9a9a9a]">Standby</span>
          )}
        </div>

        {/* Top-right Capture + People badge */}
        <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2">
          <Button
            variant="stage-outline"
            data-testid="f-09-capture-btn"
            onClick={() => {
              actions.capture()
              onCapture?.()
            }}
            disabled={!snapshot.monitoring}
          >
            <Camera size={16} strokeWidth={1.5} aria-hidden="true" />
            Capture
          </Button>

          {snapshot.monitoring && (
            <Chip
              data-testid="f-10-people-badge"
              tone={peopleTone}
              dot
              className="bg-[rgba(0,0,0,0.78)] backdrop-blur-md"
            >
              {peopleText}
            </Chip>
          )}
        </div>

        {/* Bottom-left Head-pose HUD */}
        {snapshot.headPose && snapshot.monitoring && (
          <div
            data-testid="f-12-head-hud"
            className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-10 rounded-[12px] bg-[rgba(0,0,0,0.82)] backdrop-blur-md border border-[rgba(255,255,255,0.14)] px-3 py-2 sm:px-4 sm:py-3 min-w-[190px] sm:min-w-[230px]"
          >
            <span className="sr-only">
              {`Head position ${snapshot.headLabel.toLowerCase()}, angle ${snapshot.headAngleDeg.toFixed(1)} degrees.`}
            </span>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[12px] font-medium text-[#9a9a9a]">Head position</p>
                <p
                  data-testid="f-12-head-label"
                  className="text-[22px] sm:text-[24px] font-normal leading-[1.2] tracking-[-0.02em]"
                  style={{ color: headColor }}
                >
                  {snapshot.headLabel}
                </p>
                <p
                  data-testid="f-12-head-angle"
                  className="mt-0.5 text-[12px] text-[#9a9a9a] tabular-nums"
                >
                  Angle: {snapshot.headAngleDeg.toFixed(1)} degrees
                </p>
              </div>
              <ArcGauge angleDeg={snapshot.headAngleDeg} />
            </div>

            {snapshot.headPose.position !== "normal" && snapshot.headTurningSeconds > 0 && (
              <div data-testid="f-27-head-timer" className="mt-2.5 pt-2 border-t border-[rgba(255,255,255,0.08)]">
                <div className="flex items-center justify-between text-[12px] tabular-nums">
                  <span className="text-[#ffb829] font-medium">
                    {snapshot.headTurningSeconds}s / 30s
                  </span>
                  {snapshot.headTurningProgress > 80 && (
                    <span className="text-[#ff3b4e] font-semibold uppercase tracking-[0.02em]">
                      ALERT IMMINENT
                    </span>
                  )}
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[rgba(255,255,255,0.10)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${snapshot.headTurningProgress}%`,
                      backgroundColor:
                        snapshot.headTurningProgress > 80
                          ? "#ff3b4e"
                          : snapshot.headTurningProgress > 50
                            ? "#ffb829"
                            : "#a78bff",
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Error overlay (camera denied or model failure) */}
        {snapshot.error && (
          <div
            role="alert"
            data-testid="f-22-error-state"
            className="absolute inset-0 z-20 flex items-center justify-center bg-[rgba(0,0,0,0.88)] p-6 text-center"
          >
            <div className="max-w-md space-y-4">
              <p className="text-[27px] font-normal leading-[1.1] text-[#ff3b4e]">
                {snapshot.error.kind === "camera"
                  ? "Camera access is blocked."
                  : "Detection models could not load."}
              </p>
              <p className="text-[15px] font-light text-[#bdbdbd]">
                {snapshot.error.message}
              </p>
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => {
                    actions.clearError()
                    if (snapshot.error?.kind === "camera") actions.start()
                    else window.location.reload()
                  }}
                >
                  Try again
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </InkPanel>
  )
}

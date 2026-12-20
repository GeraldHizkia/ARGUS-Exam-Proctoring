"use client"

import * as React from "react"
import { InkPanel, SeverityGlyph, Toast } from "@/src/ui"
import { LazyGazeCanvas } from "@/src/gaze"
import type { ProctorActions, ProctorSnapshot, Severity } from "@/src/proctor/types"
import { TopBar } from "./TopBar"
import { VideoStage } from "./VideoStage"
import { Toolbar } from "./Toolbar"
import { Telemetry } from "./Telemetry"
import { AlertLog } from "./AlertLog"
import { ClassroomRoster } from "./ClassroomRoster"
import { SessionDialog } from "./SessionDialog"

export interface MonitorViewProps {
  snapshot: ProctorSnapshot
  actions: ProctorActions
  videoRef: React.RefObject<HTMLVideoElement | null>
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  isDemo?: boolean
}

export function MonitorView({
  snapshot,
  actions,
  videoRef,
  canvasRef,
  isDemo = false,
}: MonitorViewProps) {
  const [toast, setToast] = React.useState<{
    open: boolean
    message: string
    canUndo?: boolean
    durationMs?: number
  }>({ open: false, message: "" })

  const [flashState, setFlashState] = React.useState<{
    severity: Severity | null
    token: number
  }>({ severity: null, token: 0 })

  const prevIncidentCountRef = React.useRef(snapshot.incidents.length)
  const prevMonitoringRef = React.useRef(snapshot.monitoring)

  React.useEffect(() => {
    if (snapshot.incidents.length > prevIncidentCountRef.current) {
      const latest = snapshot.incidents[0]
      if (latest) {
        setFlashState((cur) => ({ severity: latest.severity, token: cur.token + 1 }))
      }
    }
    prevIncidentCountRef.current = snapshot.incidents.length
  }, [snapshot.incidents])

  React.useEffect(() => {
    if (!isDemo && prevMonitoringRef.current && !snapshot.monitoring) {
      setToast({ open: true, message: "Monitoring stopped", durationMs: 4000 })
    }
    prevMonitoringRef.current = snapshot.monitoring
  }, [snapshot.monitoring, isDemo])

  const wrappedActions: ProctorActions = React.useMemo(
    () => ({
      ...actions,
      exportExcel: () => {
        actions.exportExcel()
        if (!isDemo) setToast({ open: true, message: "Excel exported", durationMs: 4000 })
      },
      exportPdf: () => {
        actions.exportPdf()
        if (!isDemo) setToast({ open: true, message: "PDF downloaded", durationMs: 4000 })
      },
    }),
    [actions, isDemo],
  )

  const MainContainer = isDemo ? "div" : "main"

  return (
    <div
      className={
        isDemo
          ? "relative bg-[#000000] text-[#ffffff] rounded-[24px] border border-[rgba(255,255,255,0.08)] overflow-hidden"
          : "relative min-h-screen bg-[#000000] text-[#ffffff]"
      }
    >
      {!isDemo && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <LazyGazeCanvas
            mode="ambient"
            tiltDeg={snapshot.headAngleDeg}
            flashSeverity={flashState.severity}
            flashToken={flashState.token}
          />
        </div>
      )}

      <div className={isDemo ? "relative z-10 flex flex-col" : "relative z-10 flex flex-col min-h-screen"}>
        <TopBar snapshot={snapshot} actions={wrappedActions} isDemo={isDemo} />

        <MainContainer className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5">
          {!isDemo && <h1 className="sr-only">Argus AI Exam Proctoring Monitor</h1>}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 xl:col-span-8 min-w-0">
              <VideoStage
                snapshot={snapshot}
                actions={wrappedActions}
                videoRef={videoRef}
                canvasRef={canvasRef}
                isDemo={isDemo}
                onCapture={() => {
                  if (!isDemo) setToast({ open: true, message: "Captured", durationMs: 4000 })
                }}
              />
              <Toolbar
                snapshot={snapshot}
                actions={wrappedActions}
                onClear={() => {
                  if (!isDemo) {
                    setToast({
                      open: true,
                      message: "Log cleared",
                      canUndo: Boolean(actions.restoreLastClear),
                      durationMs: 6000,
                    })
                  }
                }}
              />
            </div>

            <aside className="lg:col-span-5 xl:col-span-4 space-y-6 min-w-0" aria-label="Session telemetry and alerts">
              <Telemetry snapshot={snapshot} />
              {snapshot.mode === "classroom" && (
                <ClassroomRoster
                  people={snapshot.trackedPeople}
                  monitoring={snapshot.monitoring}
                />
              )}
              <AlertLog incidents={snapshot.incidents} />
            </aside>
          </div>

          {snapshot.confirmedDetections.length > 0 && (
            <InkPanel
              as="section"
              halo="critical"
              data-testid="f-28-prohibited-banner"
              className="mt-6"
              aria-labelledby="prohibited-items-heading"
            >
              <h2
                id="prohibited-items-heading"
                className="flex items-center gap-2.5 text-[20px] font-normal text-[#ff3b4e]"
              >
                <SeverityGlyph severity="critical" size={16} />
                Prohibited items flagged for review
              </h2>
              <div className="mt-4 flex flex-wrap gap-4">
                {snapshot.confirmedDetections.map((det, idx) => (
                  <div
                    key={`${det.rawClass}-${idx}`}
                    className="rounded-[12px] bg-[rgba(255,59,78,0.14)] border border-[rgba(255,59,78,0.34)] px-4 py-3"
                  >
                    <p className="text-[14px] font-semibold uppercase tracking-[0.02em] text-[#ffffff]">
                      {det.label}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#bdbdbd] tabular-nums">
                      {(det.confidence * 100).toFixed(0)}% confidence · {det.frameCount} frames
                    </p>
                  </div>
                ))}
              </div>
            </InkPanel>
          )}
        </MainContainer>
      </div>

      {!isDemo && <SessionDialog snapshot={snapshot} actions={wrappedActions} />}

      {!isDemo && (
        <Toast
          open={toast.open}
          message={toast.message}
          durationMs={toast.durationMs}
          actionLabel={toast.canUndo ? "Undo" : undefined}
          onAction={
            toast.canUndo
              ? () => {
                  actions.restoreLastClear?.()
                  setToast({ open: false, message: "" })
                }
              : undefined
          }
          onClose={() => setToast((cur) => ({ ...cur, open: false }))}
        />
      )}
    </div>
  )
}

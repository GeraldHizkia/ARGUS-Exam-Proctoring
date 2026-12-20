"use client"

import { useProctor } from "@/src/proctor/useProctor"
import { ARGUS_OVERLAY_STYLE } from "@/src/proctor/constants"
import { MonitorView } from "@/src/features/monitor"
import { useSessionRecorder } from "@/src/session"

export default function MonitorPage() {
  const { snapshot, actions, videoRef, canvasRef } = useProctor(ARGUS_OVERLAY_STYLE)
  useSessionRecorder(snapshot)

  return (
    <MonitorView
      snapshot={snapshot}
      actions={actions}
      videoRef={videoRef}
      canvasRef={canvasRef}
    />
  )
}

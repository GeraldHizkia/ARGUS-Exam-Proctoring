"use client"

import { Play, Square, RotateCcw, Volume2, VolumeX, FileSpreadsheet, FileText } from "lucide-react"
import { Button } from "@/src/ui"
import type { ProctorActions, ProctorSnapshot } from "@/src/proctor/types"

export interface ToolbarProps {
  snapshot: ProctorSnapshot
  actions: ProctorActions
  onClear?: () => void
}

export function Toolbar({ snapshot, actions, onClear }: ToolbarProps) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      {!snapshot.monitoring ? (
        <Button
          variant="primary"
          data-testid="f-15-start-stop-btn"
          onClick={actions.start}
          disabled={!snapshot.modelsReady}
          className="flex-1 min-w-[200px]"
        >
          <Play size={16} strokeWidth={1.5} aria-hidden="true" />
          {snapshot.modelsReady ? "Start Monitoring" : "Loading Models..."}
        </Button>
      ) : (
        <Button
          variant="destructive"
          data-testid="f-15-start-stop-btn"
          onClick={actions.stop}
          className="flex-1 min-w-[200px]"
        >
          <Square size={15} strokeWidth={1.5} aria-hidden="true" />
          Stop Monitoring
        </Button>
      )}

      <Button
        variant="outline"
        data-testid="f-16-clear-btn"
        onClick={() => {
          actions.clear()
          onClear?.()
        }}
      >
        <RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />
        Clear
      </Button>

      <Button
        variant="icon"
        pressed={snapshot.soundOn}
        data-testid="f-17-sound-btn"
        onClick={actions.toggleSound}
        aria-label={snapshot.soundOn ? "Mute alert sound" : "Enable alert sound"}
        title={snapshot.soundOn ? "Alert sound enabled" : "Alert sound muted"}
      >
        {snapshot.soundOn ? (
          <Volume2 size={18} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <VolumeX size={18} strokeWidth={1.5} aria-hidden="true" />
        )}
      </Button>

      <Button
        variant="outline"
        data-testid="f-18-toolbar-excel"
        onClick={actions.exportExcel}
        title="Export session data to Excel"
      >
        <FileSpreadsheet size={16} strokeWidth={1.5} aria-hidden="true" />
        Excel
      </Button>

      <Button
        variant="outline"
        data-testid="f-19-toolbar-pdf"
        onClick={actions.exportPdf}
        title="Download PDF report"
      >
        <FileText size={16} strokeWidth={1.5} aria-hidden="true" />
        PDF
      </Button>
    </div>
  )
}

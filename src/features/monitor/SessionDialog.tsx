"use client"

import * as React from "react"
import { Play } from "lucide-react"
import { Button, Dialog, SeverityGlyph } from "@/src/ui"
import type { ProctorActions, ProctorSnapshot } from "@/src/proctor/types"

export interface SessionDialogProps {
  snapshot: ProctorSnapshot
  actions: ProctorActions
}

export function SessionDialog({ snapshot, actions }: SessionDialogProps) {
  const studentId = React.useId()
  const invigilatorId = React.useId()

  return (
    <Dialog
      open={snapshot.sessionFormOpen}
      onClose={actions.closeSessionForm}
      data-testid="f-25-session-modal"
      title="Start exam session"
      description="Enter examinee and invigilator details before the watch begins."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          actions.submitSessionForm()
        }}
        className="space-y-5"
      >
        <div>
          <label
            htmlFor={studentId}
            className="block text-[13px] font-medium text-[#bdbdbd] mb-2"
          >
            Student Name
          </label>
          <input
            id={studentId}
            type="text"
            data-testid="f-25-student-input"
            value={snapshot.formStudentName}
            onChange={(e) => actions.setFormStudentName(e.target.value)}
            placeholder="Your Name"
            autoFocus
            className="w-full min-h-[44px] rounded-[12px] bg-[#000000] border border-[rgba(255,255,255,0.16)] focus:border-[#8052ff] focus:outline-none px-4 py-2.5 text-[15px] text-[#ffffff] placeholder:text-[#9a9a9a] transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor={invigilatorId}
            className="block text-[13px] font-medium text-[#bdbdbd] mb-2"
          >
            Invigilator Name
          </label>
          <input
            id={invigilatorId}
            type="text"
            data-testid="f-25-invigilator-input"
            value={snapshot.formInvigilatorName}
            onChange={(e) => actions.setFormInvigilatorName(e.target.value)}
            placeholder="Invigilator Name"
            className="w-full min-h-[44px] rounded-[12px] bg-[#000000] border border-[rgba(255,255,255,0.16)] focus:border-[#8052ff] focus:outline-none px-4 py-2.5 text-[15px] text-[#ffffff] placeholder:text-[#9a9a9a] transition-colors"
          />
        </div>

        {snapshot.formError && (
          <p
            role="alert"
            data-testid="f-25-form-error"
            className="flex items-center gap-2 text-[13px] text-[#ff3b4e]"
          >
            <SeverityGlyph severity="critical" size={14} />
            <span>{snapshot.formError}</span>
          </p>
        )}

        <div className="pt-2 flex items-center justify-end gap-3">
          <Button
            variant="outline"
            data-testid="f-25-cancel-btn"
            onClick={actions.closeSessionForm}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            data-testid="f-25-submit-btn"
          >
            <Play size={16} strokeWidth={1.5} aria-hidden="true" />
            Start Monitoring
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

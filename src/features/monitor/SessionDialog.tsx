"use client"

import * as React from "react"
import { Play, User, Users } from "lucide-react"
import { Button, Dialog, SeverityGlyph } from "@/src/ui"
import type { ProctorActions, ProctorSnapshot } from "@/src/proctor/types"

export interface SessionDialogProps {
  snapshot: ProctorSnapshot
  actions: ProctorActions
}

export function SessionDialog({ snapshot, actions }: SessionDialogProps) {
  const studentId = React.useId()
  const roomId = React.useId()
  const rosterId = React.useId()
  const invigilatorId = React.useId()
  const isClassroom = snapshot.formMode === "classroom"

  return (
    <Dialog
      open={snapshot.sessionFormOpen}
      onClose={actions.closeSessionForm}
      data-testid="f-25-session-modal"
      title="Start exam session"
      description="Choose single-examinee or classroom multi-person mode before the watch begins."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          actions.submitSessionForm()
        }}
        className="space-y-5"
      >
        <div role="radiogroup" aria-label="Monitoring mode" className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            role="radio"
            aria-checked={!isClassroom}
            onClick={() => actions.setFormMode("single")}
            className={`flex items-start gap-2.5 rounded-[12px] border p-3 text-left transition-colors ${
              !isClassroom
                ? "border-[#8052ff] bg-[rgba(128,82,255,0.14)] text-[#ffffff]"
                : "border-[rgba(255,255,255,0.12)] bg-[#000000] text-[#bdbdbd] hover:border-[rgba(255,255,255,0.24)]"
            }`}
          >
            <User size={16} className="mt-0.5 shrink-0 text-[#a78bff]" aria-hidden="true" />
            <div>
              <p className="text-[13px] font-medium text-[#ffffff]">Single examinee</p>
              <p className="mt-0.5 text-[11px] text-[#9a9a9a]">1 person · flags extra faces</p>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={isClassroom}
            onClick={() => actions.setFormMode("classroom")}
            className={`flex items-start gap-2.5 rounded-[12px] border p-3 text-left transition-colors ${
              isClassroom
                ? "border-[#8052ff] bg-[rgba(128,82,255,0.14)] text-[#ffffff]"
                : "border-[rgba(255,255,255,0.12)] bg-[#000000] text-[#bdbdbd] hover:border-[rgba(255,255,255,0.24)]"
            }`}
          >
            <Users size={16} className="mt-0.5 shrink-0 text-[#a78bff]" aria-hidden="true" />
            <div>
              <p className="text-[13px] font-medium text-[#ffffff]">Classroom (10–20)</p>
              <p className="mt-0.5 text-[11px] text-[#9a9a9a]">Multi-person · per-seat tracking</p>
            </div>
          </button>
        </div>

        {!isClassroom ? (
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
        ) : (
          <>
            <div>
              <label
                htmlFor={roomId}
                className="block text-[13px] font-medium text-[#bdbdbd] mb-2"
              >
                Room / Exam Title
              </label>
              <input
                id={roomId}
                type="text"
                value={snapshot.formRoomName}
                onChange={(e) => actions.setFormRoomName(e.target.value)}
                placeholder="e.g. Final Exam Proctoring — Informatics Lab A"
                autoFocus
                className="w-full min-h-[44px] rounded-[12px] bg-[#000000] border border-[rgba(255,255,255,0.16)] focus:border-[#8052ff] focus:outline-none px-4 py-2.5 text-[15px] text-[#ffffff] placeholder:text-[#9a9a9a] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor={rosterId}
                className="block text-[13px] font-medium text-[#bdbdbd] mb-1.5"
              >
                Student Roster (optional, one per line)
              </label>
              <textarea
                id={rosterId}
                rows={3}
                value={snapshot.formRosterText}
                onChange={(e) => actions.setFormRosterText(e.target.value)}
                placeholder={"Raka Pratama | STU-2026-001\nNadia Kusuma | STU-2026-002"}
                className="w-full rounded-[12px] bg-[#000000] border border-[rgba(255,255,255,0.16)] focus:border-[#8052ff] focus:outline-none px-4 py-2.5 text-[13px] text-[#ffffff] placeholder:text-[#9a9a9a] transition-colors"
              />
              <p className="mt-1 text-[11px] text-[#9a9a9a]">
                Leave blank to auto-assign Seat 01–20 as students are detected.
              </p>
            </div>
          </>
        )}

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

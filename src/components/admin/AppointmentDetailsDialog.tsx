"use client";

import * as React from "react";
import { Calendar, Check, Clock, Mail, Phone, Trash2, X } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  DangerButton,
  FormField,
  PrimaryButton,
  SecondaryButton,
} from "@/components/admin/ui";
import { ModalDialog } from "@/components/ui/dialog";
import { PREFERRED_TIME_SLOTS } from "@/config/clinic";
import { formatDateDisplay } from "@/lib/utils";
import type { Appointment, AppointmentStatus } from "@/types/database";

export function AppointmentDetailsDialog(props: {
  appointment: Appointment | null;
  busy: boolean;
  onClose: () => void;
  onSave: (payload: {
    id: string;
    status: AppointmentStatus;
    preferred_date: string;
    preferred_time: string;
    admin_notes: string;
  }) => void;
  onQuickConfirm: (appointment: Appointment) => void;
  onQuickCancel: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
}) {
  if (!props.appointment) return null;
  return (
    <AppointmentDetailsDialogInner
      key={`${props.appointment.id}-${props.appointment.updated_at}`}
      {...props}
      appointment={props.appointment}
    />
  );
}

function AppointmentDetailsDialogInner({
  appointment,
  busy,
  onClose,
  onSave,
  onQuickConfirm,
  onQuickCancel,
  onDelete,
}: {
  appointment: Appointment;
  busy: boolean;
  onClose: () => void;
  onSave: (payload: {
    id: string;
    status: AppointmentStatus;
    preferred_date: string;
    preferred_time: string;
    admin_notes: string;
  }) => void;
  onQuickConfirm: (appointment: Appointment) => void;
  onQuickCancel: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
}) {
  const [editStatus, setEditStatus] = React.useState<AppointmentStatus>(appointment.status);
  const [editDate, setEditDate] = React.useState(appointment.preferred_date);
  const [editTime, setEditTime] = React.useState(appointment.preferred_time);
  const [editNotes, setEditNotes] = React.useState(appointment.admin_notes || "");

  return (
    <ModalDialog
      open
      onClose={busy ? () => {} : onClose}
      title={`Appointment Details — ${appointment.patient_name}`}
      className="w-[min(95vw,44rem)]"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            id: appointment.id,
            status: editStatus,
            preferred_date: editDate,
            preferred_time: editTime,
            admin_notes: editNotes,
          });
        }}
        className="space-y-5"
      >
        {/* Patient Summary Block */}
        <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F7F9FA] p-4 text-[13px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Patient Name
              </p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#193442]">
                {appointment.patient_name}
              </p>
            </div>
            <StatusBadge status={appointment.status} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#64748B]">Phone</p>
                <p className="font-medium tabular-nums text-[#193442]">{appointment.phone}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#64748B]">Email</p>
                <p className="truncate font-medium text-[#193442]">
                  {appointment.email || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-medium text-[#64748B]">Requested Date</p>
                <p className="font-medium text-[#193442]">
                  {formatDateDisplay(appointment.preferred_date)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-medium text-[#64748B]">Requested Time</p>
                <p className="font-medium text-[#193442]">{appointment.preferred_time}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] pt-3">
            <p className="text-[11px] font-medium text-[#64748B]">Service Interest</p>
            <p className="mt-0.5 font-medium text-[#193442]">
              {appointment.service_interest || "General Dental Consultation"}
            </p>
          </div>

          <div className="border-t border-[#E2E8F0] pt-3">
            <p className="text-[11px] font-medium text-[#64748B]">Patient Message</p>
            <p className="mt-0.5 whitespace-pre-line text-[#193442]">
              {appointment.message || "No additional message submitted."}
            </p>
          </div>
        </div>

        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-900">
          Online submissions are <strong>enquiries</strong> until explicitly confirmed by clinic staff.
        </p>

        {/* Editable Fields */}
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField htmlFor="modal-status" label="Status">
            <select
              id="modal-status"
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as AppointmentStatus)}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </FormField>

          <FormField htmlFor="modal-date" label="Preferred Date">
            <input
              id="modal-date"
              type="date"
              value={editDate}
              onChange={(e) => setEditDate(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </FormField>

          <FormField htmlFor="modal-time" label="Time Window">
            <select
              id="modal-time"
              value={editTime}
              onChange={(e) => setEditTime(e.target.value)}
              className={ADMIN_SELECT_CLASS}
            >
              {!PREFERRED_TIME_SLOTS.includes(
                editTime as (typeof PREFERRED_TIME_SLOTS)[number]
              ) && <option value={editTime}>{editTime}</option>}
              {PREFERRED_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField htmlFor="modal-notes" label="Admin Notes">
          <textarea
            id="modal-notes"
            rows={3}
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            placeholder="Internal callback or confirmation notes…"
            className={ADMIN_TEXTAREA_CLASS}
          />
        </FormField>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {appointment.status === "pending" && (
              <SecondaryButton
                size="sm"
                disabled={busy}
                onClick={() => onQuickConfirm(appointment)}
              >
                <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                <span>Confirm</span>
              </SecondaryButton>
            )}
            {appointment.status !== "cancelled" && appointment.status !== "completed" && (
              <SecondaryButton
                size="sm"
                disabled={busy}
                onClick={() => onQuickCancel(appointment)}
              >
                <X className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                <span>Cancel Request</span>
              </SecondaryButton>
            )}
            <DangerButton
              size="sm"
              disabled={busy}
              onClick={() => onDelete(appointment)}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </DangerButton>
          </div>

          <div className="flex items-center gap-2">
            <SecondaryButton onClick={onClose} disabled={busy}>
              Close
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save Changes"}
            </PrimaryButton>
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}

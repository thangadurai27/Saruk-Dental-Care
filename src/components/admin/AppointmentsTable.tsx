"use client";

import * as React from "react";
import {
  Calendar,
  CalendarCheck,
  Check,
  Clock,
  Eye,
  Mail,
  MoreVertical,
  Phone,
  Trash2,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  ADMIN_TABLE_HEAD_ROW_CLASS,
  ADMIN_TABLE_TD_CLASS,
  ADMIN_TABLE_TH_CLASS,
  ContentCard,
  EmptyState,
  SecondaryButton,
} from "@/components/admin/ui";
import { formatDateDisplay } from "@/lib/utils";
import type { Appointment } from "@/types/database";

function RowActionsMenu({
  appointment,
  busy,
  onView,
  onConfirm,
  onCancel,
  onDelete,
}: {
  appointment: Appointment;
  busy: boolean;
  onView: () => void;
  onConfirm: () => void;
  onCancel: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div className="relative inline-flex items-center justify-end gap-1.5" ref={menuRef}>
      <button
        type="button"
        onClick={onView}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B] cursor-pointer"
      >
        <Eye className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
        <span>View</span>
      </button>

      <button
        type="button"
        disabled={busy}
        onClick={() => setOpen((o) => !o)}
        aria-label={`More actions for ${appointment.patient_name}`}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] transition-colors hover:bg-[#F7F9FA] hover:text-[#193442] disabled:opacity-50 cursor-pointer"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-9 z-20 w-44 rounded-xl border border-[#E2E8F0] bg-white p-1 text-left shadow-lg"
        >
          {appointment.status === "pending" && (
            <button
              role="menuitem"
              type="button"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                onConfirm();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#16A34A] hover:bg-emerald-50 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Confirm</span>
            </button>
          )}
          {appointment.status !== "cancelled" && appointment.status !== "completed" && (
            <button
              role="menuitem"
              type="button"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                onCancel();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#D97706] hover:bg-amber-50 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          )}
          <div className="my-1 border-t border-[#E2E8F0]" />
          <button
            role="menuitem"
            type="button"
            disabled={busy}
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function AppointmentsTable({
  appointments,
  totalCount,
  hasActiveFilters,
  busy,
  onClearFilters,
  onView,
  onConfirm,
  onCancel,
  onDelete,
}: {
  appointments: Appointment[];
  totalCount: number;
  hasActiveFilters: boolean;
  busy: boolean;
  onClearFilters: () => void;
  onView: (appointment: Appointment) => void;
  onConfirm: (appointment: Appointment) => void;
  onCancel: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
}) {
  return (
    <ContentCard
      title="Appointment Requests"
      icon={CalendarCheck}
      badge={
        <span className="rounded-full bg-[#E8F7F5] px-2 py-0.5 text-[12px] font-medium tabular-nums text-[#075B6B]">
          {appointments.length}
        </span>
      }
      action={
        hasActiveFilters ? (
          <p className="text-[12px] text-[#64748B]">
            Showing {appointments.length} of {totalCount}
          </p>
        ) : undefined
      }
      bodyClassName="p-0"
    >
      {appointments.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={
            hasActiveFilters
              ? "No appointments match your search"
              : "No appointment requests found"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your search term or clearing the active status filter."
              : "When patients submit an enquiry from your website, it will appear here for staff confirmation."
          }
          action={
            hasActiveFilters ? (
              <SecondaryButton size="sm" onClick={onClearFilters}>
                Clear Filters
              </SecondaryButton>
            ) : undefined
          }
        />
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead>
              <tr className={ADMIN_TABLE_HEAD_ROW_CLASS}>
                <th className={ADMIN_TABLE_TH_CLASS}>Patient</th>
                <th className={ADMIN_TABLE_TH_CLASS}>Contact</th>
                <th className={ADMIN_TABLE_TH_CLASS}>Preferred Date</th>
                <th className={ADMIN_TABLE_TH_CLASS}>Preferred Time</th>
                <th className={ADMIN_TABLE_TH_CLASS}>Service Interest</th>
                <th className={ADMIN_TABLE_TH_CLASS}>Status</th>
                <th className={`${ADMIN_TABLE_TH_CLASS} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {appointments.map((appt) => (
                <tr key={appt.id} className="transition-colors hover:bg-[#F7F9FA]">
                  <td className={`${ADMIN_TABLE_TD_CLASS} font-medium whitespace-nowrap`}>
                    {appt.patient_name}
                  </td>

                  <td className={`${ADMIN_TABLE_TD_CLASS} text-[#64748B]`}>
                    <div className="flex items-center gap-1.5 font-medium tabular-nums text-[#193442] whitespace-nowrap">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" aria-hidden="true" />
                      <span>{appt.phone}</span>
                    </div>
                    {appt.email && (
                      <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#64748B]">
                        <Mail className="h-3 w-3 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                        <span className="max-w-[200px] truncate">{appt.email}</span>
                      </div>
                    )}
                  </td>

                  <td className={`${ADMIN_TABLE_TD_CLASS} text-[#64748B] whitespace-nowrap`}>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" aria-hidden="true" />
                      <span>{formatDateDisplay(appt.preferred_date)}</span>
                    </span>
                  </td>

                  <td className={`${ADMIN_TABLE_TD_CLASS} text-[#64748B] whitespace-nowrap`}>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" aria-hidden="true" />
                      <span>{appt.preferred_time}</span>
                    </span>
                  </td>

                  <td className={`${ADMIN_TABLE_TD_CLASS} max-w-[200px] text-[#64748B]`}>
                    <span className="line-clamp-2">
                      {appt.service_interest || "General Dental Consultation"}
                    </span>
                  </td>

                  <td className={`${ADMIN_TABLE_TD_CLASS} whitespace-nowrap`}>
                    <StatusBadge status={itemStatus(appt.status)} />
                  </td>

                  <td className={`${ADMIN_TABLE_TD_CLASS} text-right whitespace-nowrap`}>
                    <RowActionsMenu
                      appointment={appt}
                      busy={busy}
                      onView={() => onView(appt)}
                      onConfirm={() => onConfirm(appt)}
                      onCancel={() => onCancel(appt)}
                      onDelete={() => onDelete(appt)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ContentCard>
  );
}

function itemStatus(status: Appointment["status"]) {
  return status;
}

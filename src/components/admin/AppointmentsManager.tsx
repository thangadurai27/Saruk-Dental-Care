"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  X,
  XCircle,
} from "lucide-react";
import {
  deleteAppointmentAction,
  updateAppointmentAction,
} from "@/app/admin/actions";
import { AppointmentDetailsDialog } from "@/components/admin/AppointmentDetailsDialog";
import { AppointmentsTable } from "@/components/admin/AppointmentsTable";
import {
  AdminBanner,
  ConfirmDialog,
  FilterDropdown,
  SearchInput,
  SecondaryButton,
  StatCard,
} from "@/components/admin/ui";
import type { Appointment, AppointmentStatus } from "@/types/database";

export function AppointmentsManager({
  initialAppointments,
}: {
  initialAppointments: Appointment[];
}) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | AppointmentStatus>("all");
  const [selected, setSelected] = React.useState<Appointment | null>(null);
  const [cancelTarget, setCancelTarget] = React.useState<Appointment | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Appointment | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const totalCount = initialAppointments.length;
  const pendingCount = initialAppointments.filter((a) => a.status === "pending").length;
  const confirmedCount = initialAppointments.filter((a) => a.status === "confirmed").length;
  const cancelledCount = initialAppointments.filter((a) => a.status === "cancelled").length;

  const hasActiveFilters = search.trim().length > 0 || statusFilter !== "all";

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialAppointments.filter((appt) => {
      const matchesSearch =
        !q ||
        appt.patient_name.toLowerCase().includes(q) ||
        appt.phone.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || appt.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [initialAppointments, search, statusFilter]);

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
  }

  function handleConfirm(appt: Appointment) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateAppointmentAction(appt.id, {
        status: "confirmed",
        admin_notes: appt.admin_notes || "",
      });
      if (!res.success) {
        setFeedback({ type: "error", message: res.error || "Could not confirm appointment." });
        return;
      }
      setFeedback({
        type: "success",
        message: `Appointment for ${appt.patient_name} marked as Confirmed.`,
      });
      if (selected?.id === appt.id) setSelected(null);
      router.refresh();
    });
  }

  function executeCancel() {
    if (!cancelTarget) return;
    const appt = cancelTarget;
    setFeedback(null);
    startTransition(async () => {
      const res = await updateAppointmentAction(appt.id, {
        status: "cancelled",
        admin_notes: appt.admin_notes || "",
      });
      if (!res.success) {
        setFeedback({ type: "error", message: res.error || "Could not cancel appointment." });
        setCancelTarget(null);
        return;
      }
      setFeedback({
        type: "success",
        message: `Appointment for ${appt.patient_name} has been Cancelled.`,
      });
      setCancelTarget(null);
      if (selected?.id === appt.id) setSelected(null);
      router.refresh();
    });
  }

  function handleSaveDetails(payload: {
    id: string;
    status: AppointmentStatus;
    preferred_date: string;
    preferred_time: string;
    admin_notes: string;
  }) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateAppointmentAction(payload.id, {
        status: payload.status,
        preferred_date: payload.preferred_date,
        preferred_time: payload.preferred_time,
        admin_notes: payload.admin_notes,
      });
      if (!res.success) {
        setFeedback({ type: "error", message: res.error || "Failed to update appointment." });
        return;
      }
      setFeedback({ type: "success", message: "Appointment details updated." });
      setSelected(null);
      router.refresh();
    });
  }

  function executeDelete() {
    if (!deleteTarget) return;
    const appt = deleteTarget;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteAppointmentAction(appt.id);
      if (!res.success) {
        setFeedback({ type: "error", message: res.error || "Delete failed." });
        setDeleteTarget(null);
        return;
      }
      setFeedback({
        type: "success",
        message: `Appointment record for ${appt.patient_name} deleted.`,
      });
      setDeleteTarget(null);
      if (selected?.id === appt.id) setSelected(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      {/* 4 Unified Summary Cards */}
      <section aria-label="Appointment Statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Appointments"
            value={totalCount}
            icon={CalendarCheck}
            tone="primary"
          />
          <StatCard
            label="Pending"
            value={pendingCount}
            icon={Clock}
            tone="warning"
          />
          <StatCard
            label="Confirmed"
            value={confirmedCount}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            label="Cancelled"
            value={cancelledCount}
            icon={XCircle}
            tone="danger"
          />
        </div>
      </section>

      {feedback && (
        <AdminBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Search & Filter Bar */}
      <search className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            id="appt-search"
            value={search}
            onChange={setSearch}
            placeholder="Search by patient name or phone number…"
            ariaLabel="Search by patient name or phone number"
          />

          <FilterDropdown
            id="appt-status-filter"
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as "all" | AppointmentStatus)}
            className="sm:w-48"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </FilterDropdown>

          {hasActiveFilters && (
            <SecondaryButton onClick={clearFilters}>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </SecondaryButton>
          )}
        </div>
      </search>

      {/* Appointments Table */}
      <AppointmentsTable
        appointments={filtered}
        totalCount={totalCount}
        hasActiveFilters={hasActiveFilters}
        busy={isPending}
        onClearFilters={clearFilters}
        onView={(appt) => {
          setFeedback(null);
          setSelected(appt);
        }}
        onConfirm={handleConfirm}
        onCancel={(appt) => setCancelTarget(appt)}
        onDelete={(appt) => setDeleteTarget(appt)}
      />

      {/* Details & Edit Dialog */}
      <AppointmentDetailsDialog
        appointment={selected}
        busy={isPending}
        onClose={() => setSelected(null)}
        onSave={handleSaveDetails}
        onQuickConfirm={handleConfirm}
        onQuickCancel={(appt) => setCancelTarget(appt)}
        onDelete={(appt) => setDeleteTarget(appt)}
      />

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Appointment Request?"
        description={
          cancelTarget ? (
            <>
              Are you sure you want to mark the appointment request for{" "}
              <strong className="font-semibold text-[#193442]">
                {cancelTarget.patient_name}
              </strong>{" "}
              as cancelled?
            </>
          ) : null
        }
        confirmLabel="Cancel Appointment"
        cancelLabel="Keep Request"
        variant="primary"
        busy={isPending}
        onConfirm={executeCancel}
        onCancel={() => setCancelTarget(null)}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Appointment Record?"
        description={
          deleteTarget ? (
            <>
              Permanently delete the appointment record for{" "}
              <strong className="font-semibold text-[#193442]">
                {deleteTarget.patient_name}
              </strong>
              ? This action cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete Record"
        variant="danger"
        busy={isPending}
        onConfirm={executeDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

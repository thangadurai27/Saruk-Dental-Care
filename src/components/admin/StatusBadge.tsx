import { cn } from "@/lib/utils";
import type { AppointmentStatus, ServiceStatus } from "@/types/database";

type UnifiedStatus =
  | AppointmentStatus
  | ServiceStatus
  | "published"
  | "draft"
  | "active"
  | "inactive";

const STATUS_STYLES: Record<
  UnifiedStatus,
  { label: string; dot: string; className: string }
> = {
  pending: {
    label: "Pending",
    dot: "bg-[#D97706]",
    className: "border border-[#D97706]/25 bg-amber-50 text-amber-800",
  },
  confirmed: {
    label: "Confirmed",
    dot: "bg-[#16A34A]",
    className: "border border-[#16A34A]/25 bg-emerald-50 text-emerald-800",
  },
  cancelled: {
    label: "Cancelled",
    dot: "bg-[#DC2626]",
    className: "border border-[#DC2626]/25 bg-red-50 text-[#DC2626]",
  },
  completed: {
    label: "Completed",
    dot: "bg-[#0D9488]",
    className: "border border-[#0D9488]/25 bg-[#E8F7F5] text-[#075B6B]",
  },
  available: {
    label: "Available",
    dot: "bg-[#16A34A]",
    className: "border border-[#16A34A]/25 bg-emerald-50 text-emerald-800",
  },
  unavailable: {
    label: "Unavailable",
    dot: "bg-slate-400",
    className: "border border-[#E2E8F0] bg-slate-100 text-[#64748B]",
  },
  published: {
    label: "Published",
    dot: "bg-[#16A34A]",
    className: "border border-[#16A34A]/25 bg-emerald-50 text-emerald-800",
  },
  draft: {
    label: "Draft",
    dot: "bg-slate-400",
    className: "border border-[#E2E8F0] bg-slate-100 text-[#64748B]",
  },
  active: {
    label: "Active",
    dot: "bg-[#16A34A]",
    className: "border border-[#16A34A]/25 bg-emerald-50 text-emerald-800",
  },
  inactive: {
    label: "Inactive",
    dot: "bg-slate-400",
    className: "border border-[#E2E8F0] bg-slate-100 text-[#64748B]",
  },
};

export function StatusBadge({
  status,
  labelOverride,
  className,
}: {
  status: UnifiedStatus;
  labelOverride?: string;
  className?: string;
}) {
  const meta = STATUS_STYLES[status] ?? STATUS_STYLES.pending;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium leading-none",
        meta.className,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", meta.dot)} aria-hidden="true" />
      <span>{labelOverride ?? meta.label}</span>
    </span>
  );
}

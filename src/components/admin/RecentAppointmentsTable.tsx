import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  ADMIN_TABLE_HEAD_ROW_CLASS,
  ADMIN_TABLE_TD_CLASS,
  ADMIN_TABLE_TH_CLASS,
  ContentCard,
  EmptyState,
} from "@/components/admin/ui";
import { formatDateDisplay } from "@/lib/utils";
import type { Appointment } from "@/types/database";

export function RecentAppointmentsTable({
  appointments,
}: {
  appointments: Appointment[];
}) {
  return (
    <ContentCard
      title="Recent Appointment Requests"
      icon={CalendarCheck}
      className="flex h-full flex-col"
      bodyClassName="flex flex-1 flex-col p-0"
      action={
        <Link
          href="/admin/appointments"
          className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0D9488] transition-colors hover:text-[#075B6B]"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {appointments.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No appointment requests yet"
          description="New patient requests submitted from the website will appear here."
          className="flex-1 py-12"
        />
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className={ADMIN_TABLE_HEAD_ROW_CLASS}>
                <th className={ADMIN_TABLE_TH_CLASS}>Patient</th>
                <th className={ADMIN_TABLE_TH_CLASS}>Phone</th>
                <th className={ADMIN_TABLE_TH_CLASS}>Date &amp; Time</th>
                <th className={ADMIN_TABLE_TH_CLASS}>Service Interest</th>
                <th className={ADMIN_TABLE_TH_CLASS}>Status</th>
                <th className={`${ADMIN_TABLE_TH_CLASS} text-right`}>Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {appointments.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[#F7F9FA]">
                  <td className={`${ADMIN_TABLE_TD_CLASS} font-medium whitespace-nowrap`}>
                    {item.patient_name}
                  </td>
                  <td className={`${ADMIN_TABLE_TD_CLASS} text-[#64748B] tabular-nums whitespace-nowrap`}>
                    {item.phone}
                  </td>
                  <td className={`${ADMIN_TABLE_TD_CLASS} text-[#64748B] whitespace-nowrap`}>
                    {formatDateDisplay(item.preferred_date)}, {item.preferred_time}
                  </td>
                  <td className={`${ADMIN_TABLE_TD_CLASS} text-[#64748B] max-w-[190px] truncate`}>
                    {item.service_interest || "General Dental Consultation"}
                  </td>
                  <td className={`${ADMIN_TABLE_TD_CLASS} whitespace-nowrap`}>
                    <StatusBadge status={item.status} />
                  </td>
                  <td className={`${ADMIN_TABLE_TD_CLASS} text-right whitespace-nowrap`}>
                    <Link
                      href="/admin/appointments"
                      className="inline-flex h-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B]"
                    >
                      View
                    </Link>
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

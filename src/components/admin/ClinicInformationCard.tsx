import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Settings,
} from "lucide-react";
import { ContentCard } from "@/components/admin/ui";
import type { ClinicSettings } from "@/types/database";

export function ClinicInformationCard({
  settings,
}: {
  settings: ClinicSettings;
}) {
  return (
    <ContentCard
      title="Clinic Information"
      icon={Settings}
      className="flex h-full flex-col"
      bodyClassName="flex-1"
      action={
        <Link
          href="/admin/settings"
          className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0D9488] transition-colors hover:text-[#075B6B]"
        >
          <span>Edit Settings</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-start">
        <div className="flex items-start gap-3 sm:col-span-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
            <Building2 className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0 space-y-1.5">
            <h3 className="text-[15px] font-semibold text-[#193442]">
              {settings.clinic_name}
            </h3>
            <p className="flex items-start gap-1.5 text-[12px] leading-relaxed text-[#64748B]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]" aria-hidden="true" />
              <span className="break-words">{settings.address}</span>
            </p>
          </div>
        </div>

        <div className="space-y-3 border-t border-[#E2E8F0] pt-4 text-[13px] sm:col-span-6 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <div className="flex items-center gap-2.5 text-[#193442]">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#64748B]">Phone</p>
              <p className="truncate font-medium tabular-nums">{settings.phone}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-[#193442]">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#16A34A]/10 text-[#16A34A]">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#64748B]">WhatsApp</p>
              <p className="truncate font-medium tabular-nums">
                {settings.whatsapp_number
                  ? `+${settings.whatsapp_number.replace(/^\+/, "")}`
                  : "Not set"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-[#193442]">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#075B6B]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5 text-[12px]">
              <p className="text-[11px] font-medium text-[#64748B]">Opening Hours</p>
              <p className="font-medium text-[#193442]">
                Mon–Sat: {settings.opening_hours.monday}
              </p>
              <p className="text-[#64748B]">Sun: {settings.opening_hours.sunday}</p>
            </div>
          </div>
        </div>
      </div>
    </ContentCard>
  );
}

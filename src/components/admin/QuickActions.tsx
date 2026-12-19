import Link from "next/link";
import {
  CalendarCheck,
  FilePlus2,
  ImagePlus,
  PlusCircle,
  UserPlus,
  Zap,
} from "lucide-react";
import { ContentCard } from "@/components/admin/ui";

const ACTIONS = [
  { href: "/admin/services", label: "Add New Service", icon: PlusCircle },
  { href: "/admin/doctors", label: "Add Doctor", icon: UserPlus },
  { href: "/admin/gallery", label: "Upload Gallery Image", icon: ImagePlus },
  { href: "/admin/blog", label: "Create Blog Post", icon: FilePlus2 },
  { href: "/admin/appointments", label: "View Appointments", icon: CalendarCheck, spanFull: true },
] as const;

export function QuickActions() {
  return (
    <ContentCard
      title="Quick Actions"
      description="Jump directly to common tasks"
      icon={Zap}
      className="flex h-full flex-col"
      bodyClassName="flex-1 p-4"
    >
      <div className="grid grid-cols-2 gap-2.5">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          const isWide = "spanFull" in action && action.spanFull;
          return (
            <Link
              key={action.label}
              href={action.href}
              className={`group flex items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F7F9FA] p-3 text-center transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] ${
                isWide ? "col-span-2 min-h-[48px] flex-row gap-2.5" : "min-h-[80px] flex-col gap-2"
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#0D9488] ring-1 ring-[#E2E8F0] transition-colors group-hover:bg-[#075B6B] group-hover:text-white group-hover:ring-[#075B6B]">
                <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="text-[12px] font-medium leading-tight text-[#193442]">
                {action.label}
              </span>
            </Link>
          );
        })}
      </div>
    </ContentCard>
  );
}

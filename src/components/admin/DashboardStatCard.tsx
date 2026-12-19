import type { LucideIcon } from "lucide-react";
import { StatCard, type AdminStatTone } from "@/components/admin/ui";

export type StatTone = "teal" | "amber" | "green" | "sky" | "indigo" | "red";

const TONE_MAP: Record<StatTone, AdminStatTone> = {
  teal: "teal",
  amber: "warning",
  green: "success",
  sky: "primary",
  indigo: "primary",
  red: "danger",
};

export function DashboardStatCard({
  label,
  value,
  icon,
  tone = "teal",
  href,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: StatTone;
  href?: string;
}) {
  return (
    <StatCard
      label={label}
      value={value}
      icon={icon}
      tone={TONE_MAP[tone]}
      href={href}
    />
  );
}

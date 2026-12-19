import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

export interface ContentMetric {
  label: string;
  value: number;
  tone?: "default" | "green" | "amber" | "teal";
}

const METRIC_COLOR = {
  default: "text-[#193442]",
  green: "text-[#16A34A]",
  amber: "text-[#D97706]",
  teal: "text-[#0D9488]",
};

export function ContentOverviewCard({
  title,
  total,
  icon: Icon,
  href,
  metrics,
}: {
  title: string;
  total: number;
  icon: LucideIcon;
  href: string;
  metrics: ContentMetric[];
}) {
  return (
    <Link
      href={href}
      className="group flex h-full min-w-0 flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#0D9488]/60"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
              <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </span>
            <h3 className="truncate text-[15px] font-semibold text-[#193442]">
              {title}
            </h3>
          </div>
          <span className="text-[20px] font-semibold leading-none tabular-nums text-[#075B6B]">
            {total}
          </span>
        </div>

        <dl className="mt-4 space-y-1.5 border-t border-[#E2E8F0] pt-3 text-[12px]">
          {metrics.map((metric) => (
            <div key={metric.label} className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">{metric.label}</dt>
              <dd
                className={`font-semibold tabular-nums ${
                  METRIC_COLOR[metric.tone ?? "default"]
                }`}
              >
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-[12px] font-medium text-[#0D9488] transition-colors group-hover:text-[#075B6B]">
        <span>Manage {title}</span>
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

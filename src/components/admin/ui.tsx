import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Re-export interactive Client primitives so callers keep importing from "@/components/admin/ui"
export { ConfirmDialog, FilterDropdown, SearchInput } from "@/components/admin/ui-client";

/* ==========================================================================
   Shared Design System Style Constants
   Palette:
     Primary:   #075B6B (Deep Teal)
     Secondary: #0D9488 (Teal)
     Accent:    #E8F7F5 (Light Teal)
     Canvas:    #F7F9FA
     Card:      #FFFFFF
     Text:      #193442
     Muted:     #64748B
     Border:    #E2E8F0
     Success:   #16A34A
     Warning:   #D97706
     Danger:    #DC2626
   ========================================================================== */

export const ADMIN_INPUT_CLASS =
  "flex h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[14px] text-[#193442] placeholder:text-[#94A3B8] transition-colors focus:border-[#0D9488] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F7F9FA] disabled:text-[#94A3B8] aria-[invalid=true]:border-[#DC2626]";

export const ADMIN_TEXTAREA_CLASS =
  "flex min-h-[88px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-[14px] leading-relaxed text-[#193442] placeholder:text-[#94A3B8] transition-colors focus:border-[#0D9488] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F7F9FA] disabled:text-[#94A3B8] aria-[invalid=true]:border-[#DC2626]";

export const ADMIN_SELECT_CLASS =
  "flex h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[14px] text-[#193442] transition-colors focus:border-[#0D9488] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F7F9FA] disabled:text-[#94A3B8] aria-[invalid=true]:border-[#DC2626]";

export const ADMIN_TABLE_HEAD_ROW_CLASS =
  "border-b border-[#E2E8F0] bg-[#F7F9FA] text-[12px] font-semibold uppercase tracking-wide text-[#64748B]";

export const ADMIN_TABLE_TH_CLASS = "px-4 py-3 text-left whitespace-nowrap";
export const ADMIN_TABLE_TD_CLASS = "px-4 py-3.5 text-[13px] text-[#193442]";

/* ==========================================================================
   Buttons (Server-safe — interactive handlers pass normally in Client Components)
   ========================================================================== */

type AdminButtonSize = "sm" | "default";

const BTN_SIZE_CLASSES: Record<AdminButtonSize, string> = {
  sm: "h-8 px-3 text-[13px] gap-1.5",
  default: "h-10 px-4 text-[14px] gap-2",
};

interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: AdminButtonSize;
}

export const PrimaryButton = React.forwardRef<HTMLButtonElement, AdminButtonProps>(
  ({ className, size = "default", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#075B6B] font-medium text-white transition-colors hover:bg-[#0D9488] disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
        BTN_SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  )
);
PrimaryButton.displayName = "PrimaryButton";

export const SecondaryButton = React.forwardRef<HTMLButtonElement, AdminButtonProps>(
  ({ className, size = "default", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-white font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B] disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
        BTN_SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  )
);
SecondaryButton.displayName = "SecondaryButton";

export const DangerButton = React.forwardRef<HTMLButtonElement, AdminButtonProps>(
  ({ className, size = "default", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#DC2626] font-medium text-white transition-colors hover:bg-red-700 disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
        BTN_SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  )
);
DangerButton.displayName = "DangerButton";

/* ==========================================================================
   StatCard (Server-safe crisp white card — no loud pastel backgrounds)
   ========================================================================== */

export type AdminStatTone = "teal" | "primary" | "success" | "warning" | "danger" | "neutral";

const STAT_TONE_STYLES: Record<
  AdminStatTone,
  { iconBg: string; iconText: string; valueText: string }
> = {
  primary: {
    iconBg: "bg-[#E8F7F5]",
    iconText: "text-[#075B6B]",
    valueText: "text-[#193442]",
  },
  teal: {
    iconBg: "bg-[#E8F7F5]",
    iconText: "text-[#0D9488]",
    valueText: "text-[#193442]",
  },
  success: {
    iconBg: "bg-[#16A34A]/10",
    iconText: "text-[#16A34A]",
    valueText: "text-[#193442]",
  },
  warning: {
    iconBg: "bg-[#D97706]/10",
    iconText: "text-[#D97706]",
    valueText: "text-[#193442]",
  },
  danger: {
    iconBg: "bg-[#DC2626]/10",
    iconText: "text-[#DC2626]",
    valueText: "text-[#193442]",
  },
  neutral: {
    iconBg: "bg-slate-100",
    iconText: "text-[#64748B]",
    valueText: "text-[#193442]",
  },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "teal",
  href,
  active = false,
  onClick,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: AdminStatTone;
  href?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const styles = STAT_TONE_STYLES[tone];

  const classes = cn(
    "flex h-full w-full items-center gap-3.5 rounded-xl border bg-white p-4 text-left transition-colors",
    active ? "border-[#0D9488] ring-1 ring-[#0D9488]/30" : "border-[#E2E8F0]",
    (href || onClick) && "hover:border-[#0D9488]/60 cursor-pointer"
  );

  const content = (
    <>
      <span
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
          styles.iconBg,
          styles.iconText
        )}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className={cn("text-[22px] font-semibold leading-none tabular-nums", styles.valueText)}>
          {value}
        </p>
        <p className="mt-1.5 truncate text-[12px] font-medium text-[#64748B]">
          {label}
        </p>
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    );
  }

  return <div className={classes}>{content}</div>;
}

/* ==========================================================================
   ContentCard & PageHeader (Server-safe)
   ========================================================================== */

export function ContentCard({
  title,
  description,
  icon: Icon,
  badge,
  action,
  className,
  bodyClassName,
  children,
}: {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  const hasHeader = Boolean(title || action);
  return (
    <section
      className={cn(
        "min-w-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white",
        className
      )}
    >
      {hasHeader && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {Icon && (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
                <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {title && (
                  <h2 className="truncate text-[15px] font-semibold leading-snug text-[#193442]">
                    {title}
                  </h2>
                )}
                {badge}
              </div>
              {description && (
                <p className="truncate text-[12px] text-[#64748B]">{description}</p>
              )}
            </div>
          </div>
          {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  actions,
  className,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {Icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
            <Icon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-[18px] font-semibold leading-tight text-[#193442]">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 truncate text-[13px] text-[#64748B]">{description}</p>
          )}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ==========================================================================
   FormField (Server-safe)
   ========================================================================== */

export function FormField({
  htmlFor,
  label,
  required,
  helperText,
  error,
  className,
  children,
}: {
  htmlFor?: string;
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string | null;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="block text-[13px] font-medium text-[#193442]"
      >
        {label}
        {required && <span className="ml-0.5 text-[#DC2626]">*</span>}
      </label>
      {children}
      {helperText && !error && (
        <p className="text-[12px] text-[#64748B]">{helperText}</p>
      )}
      {error && (
        <p role="alert" className="text-[12px] font-medium text-[#DC2626]">
          {error}
        </p>
      )}
    </div>
  );
}

/* ==========================================================================
   EmptyState & LoadingState (Server-safe)
   ========================================================================== */

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 py-14 text-center",
        className
      )}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F7F5] text-[#0D9488]">
        <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
      </span>
      <p className="mt-3 text-[15px] font-semibold text-[#193442]">{title}</p>
      {description && (
        <p className="mt-1 max-w-md text-[13px] text-[#64748B]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingState({
  label = "Loading…",
  rows = 4,
}: {
  label?: string;
  rows?: number;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-5"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-10 w-full animate-pulse rounded-lg bg-[#F1F5F9]"
        />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

/* ==========================================================================
   AdminBanner (Server-safe)
   ========================================================================== */

export function AdminBanner({
  type,
  message,
  onDismiss,
  className,
}: {
  type: "success" | "warning" | "error";
  message: string;
  onDismiss?: () => void;
  className?: string;
}) {
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] font-medium",
        type === "error"
          ? "border-red-200 bg-red-50 text-[#DC2626]"
          : type === "warning"
            ? "border-amber-200 bg-amber-50 text-amber-900"
            : "border-emerald-200 bg-emerald-50 text-emerald-800",
        className
      )}
    >
      <span className="inline-flex min-w-0 items-center gap-2">
        {type === "success" && (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
        )}
        {type === "warning" && (
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
        )}
        {type === "error" && (
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
        )}
        <span className="break-words">{message}</span>
      </span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="shrink-0 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

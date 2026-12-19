"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ExternalLink,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { SarukLogoMark } from "@/components/brand/SarukLogo";
import { cn } from "@/lib/utils";

export const ADMIN_NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarCheck },
  { href: "/admin/reviews", label: "Patient Reviews", icon: MessageSquareQuote },
  { href: "/admin/services", label: "Services", icon: Stethoscope },
  { href: "/admin/doctors", label: "Doctors", icon: UserRound },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/blog", label: "Blog", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

interface TooltipState {
  label: string;
  top: number;
  left: number;
}

export function AdminSidebar({
  userEmail,
  collapsed = false,
  showCollapseToggle = true,
  onToggleCollapse,
  onSignOut,
  onNavigate,
}: {
  userEmail?: string | null;
  collapsed?: boolean;
  showCollapseToggle?: boolean;
  onToggleCollapse?: () => void;
  onSignOut: () => void;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [tooltip, setTooltip] = React.useState<TooltipState | null>(null);
  const [accountPopoverOpen, setAccountPopoverOpen] = React.useState(false);
  const popoverRef = React.useRef<HTMLDivElement>(null);

  const displayEmail = userEmail || "Administrator";

  React.useEffect(() => {
    if (!accountPopoverOpen) return;
    function handleOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setAccountPopoverOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setAccountPopoverOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [accountPopoverOpen]);

  function showTooltip(e: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>, label: string) {
    if (!collapsed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  }

  function hideTooltip() {
    setTooltip(null);
  }

  return (
    <div className="flex h-full flex-col justify-between bg-[#075B6B] text-white select-none">
      {/* Top: Brand Header + Collapse/Expand Toggle + Navigation */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
        {/* Brand + Toggle */}
        <div
          className={cn(
            "flex shrink-0 border-b border-white/15 transition-all duration-250",
            collapsed
              ? "flex-col items-center gap-2.5 px-2 py-3.5"
              : "items-center justify-between gap-2 px-3.5 py-4"
          )}
        >
          <Link
            href="/admin/dashboard"
            onClick={onNavigate}
            onMouseEnter={(e) => showTooltip(e, "Saruk Dental Care")}
            onMouseLeave={hideTooltip}
            onFocus={(e) => showTooltip(e, "Saruk Dental Care")}
            onBlur={hideTooltip}
            aria-label="Saruk Dental Care Admin Dashboard"
            className={cn(
              "flex min-w-0 items-center gap-2.5 rounded-lg transition-colors hover:bg-white/10",
              collapsed ? "justify-center p-1" : "p-1"
            )}
          >
            <SarukLogoMark
              variant="dark"
              className={cn(
                "transition-all duration-250",
                collapsed ? "h-10 w-10" : "h-9 w-9"
              )}
            />
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[14px] font-semibold tracking-tight text-white">
                  Saruk Dental Care
                </p>
                <p className="mt-0.5 truncate text-[11px] font-normal text-[#B5E7E1]">
                  Admin Portal
                </p>
              </div>
            )}
          </Link>

          {showCollapseToggle && onToggleCollapse && (
            <button
              type="button"
              onClick={() => {
                hideTooltip();
                setAccountPopoverOpen(false);
                onToggleCollapse();
              }}
              onMouseEnter={(e) =>
                showTooltip(e, collapsed ? "Expand sidebar" : "Collapse sidebar")
              }
              onMouseLeave={hideTooltip}
              onFocus={(e) =>
                showTooltip(e, collapsed ? "Expand sidebar" : "Collapse sidebar")
              }
              onBlur={hideTooltip}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/8 text-[#B5E7E1] transition-colors hover:bg-white/18 hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Admin Navigation"
          className={cn("flex-1 space-y-2 py-4", collapsed ? "px-2.5" : "px-3")}
        >
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin/dashboard"
                ? pathname === "/admin/dashboard" || pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  hideTooltip();
                  onNavigate?.();
                }}
                onMouseEnter={(e) => showTooltip(e, item.label)}
                onMouseLeave={hideTooltip}
                onFocus={(e) => showTooltip(e, item.label)}
                onBlur={hideTooltip}
                aria-current={active ? "page" : undefined}
                aria-label={collapsed ? item.label : undefined}
                className={cn(
                  "flex h-[44px] items-center rounded-lg text-[14px] transition-colors",
                  collapsed
                    ? "mx-auto w-[44px] justify-center px-0"
                    : "w-full gap-3 px-3",
                  active
                    ? "bg-[#0D9488] font-semibold text-white"
                    : "font-medium text-white/85 hover:bg-white/12 hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 shrink-0",
                    active ? "text-white" : "text-[#B5E7E1]"
                  )}
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Account + Public Site + Sign Out */}
      <div
        className={cn(
          "relative shrink-0 border-t border-white/15 py-3.5",
          collapsed ? "flex flex-col items-center gap-2 px-2.5" : "space-y-2.5 px-3"
        )}
        ref={popoverRef}
      >
        {collapsed ? (
          <>
            <button
              type="button"
              onClick={() => {
                hideTooltip();
                setAccountPopoverOpen((o) => !o);
              }}
              onMouseEnter={(e) => showTooltip(e, `Signed in: ${displayEmail}`)}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip(e, `Signed in: ${displayEmail}`)}
              onBlur={hideTooltip}
              aria-label={`Account menu for ${displayEmail}`}
              aria-expanded={accountPopoverOpen}
              aria-haspopup="menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/12 text-[#B5E7E1] transition-colors hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              href="/"
              onClick={() => {
                hideTooltip();
                onNavigate?.();
              }}
              onMouseEnter={(e) => showTooltip(e, "View Public Website")}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip(e, "View Public Website")}
              onBlur={hideTooltip}
              aria-label="View Public Website"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <ExternalLink className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => {
                hideTooltip();
                onSignOut();
              }}
              onMouseEnter={(e) => showTooltip(e, "Sign Out")}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip(e, "Sign Out")}
              onBlur={hideTooltip}
              aria-label="Sign Out"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#075B6B] transition-colors hover:bg-white cursor-pointer"
            >
              <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>

            {accountPopoverOpen && (
              <div
                role="menu"
                className="fixed bottom-4 left-[84px] z-50 w-56 rounded-xl border border-[#E2E8F0] bg-white p-1.5 text-[#193442] shadow-xl"
              >
                <div className="border-b border-[#E2E8F0] px-3 py-2">
                  <p className="text-[11px] font-medium text-[#64748B]">Signed in as</p>
                  <p className="truncate text-[13px] font-semibold text-[#193442]">
                    {displayEmail}
                  </p>
                </div>
                <div className="pt-1">
                  <Link
                    role="menuitem"
                    href="/"
                    onClick={() => {
                      setAccountPopoverOpen(false);
                      onNavigate?.();
                    }}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#193442] hover:bg-[#E8F7F5] hover:text-[#075B6B]"
                  >
                    <ExternalLink className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                    <span>View Public Website</span>
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setAccountPopoverOpen(false);
                      onSignOut();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5 px-1.5 pb-1">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#B5E7E1]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] font-normal text-white/70">Signed in as</p>
                <p
                  className="truncate text-[12px] font-medium text-white"
                  title={displayEmail}
                >
                  {displayEmail}
                </p>
              </div>
            </div>

            <Link
              href="/"
              onClick={onNavigate}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 text-[13px] font-medium text-white transition-colors hover:bg-white/18"
            >
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>View Public Website</span>
            </Link>

            <button
              type="button"
              onClick={onSignOut}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#E8F7F5] px-3 text-[13px] font-medium text-[#075B6B] transition-colors hover:bg-white cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </>
        )}
      </div>

      {/* Unclipped Fixed-Position Tooltip for Collapsed State */}
      {collapsed && tooltip && !accountPopoverOpen && (
        <div
          role="tooltip"
          style={{
            top: tooltip.top,
            left: tooltip.left,
            transform: "translateY(-50%)",
          }}
          className="pointer-events-none fixed z-[60] whitespace-nowrap rounded-lg bg-[#193442] px-2.5 py-1.5 text-[12px] font-medium text-white shadow-lg ring-1 ring-white/10"
        >
          {tooltip.label}
        </div>
      )}
    </div>
  );
}

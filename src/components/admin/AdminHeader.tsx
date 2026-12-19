"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ExternalLink, LogOut, Menu, Settings, UserRound, X } from "lucide-react";

export function AdminHeader({
  title,
  description,
  userEmail,
  mobileMenuOpen,
  onToggleMobileMenu,
  onSignOut,
}: {
  title: string;
  description: string;
  userEmail?: string | null;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onSignOut: () => void;
}) {
  const [profileOpen, setProfileOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setProfileOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const displayEmail = userEmail || "admin@sarukdentalcare";
  const displayInitial = displayEmail.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
      <div className="flex min-h-[76px] w-full items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Mobile drawer toggle + Page Title & Description */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? "Close admin menu" : "Open admin menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#193442] transition-colors hover:bg-[#F7F9FA] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-[22px] font-semibold leading-tight tracking-tight text-[#193442] sm:text-[26px]">
              {title}
            </h1>
            <p className="mt-0.5 truncate text-[13px] text-[#64748B]">{description}</p>
          </div>
        </div>

        {/* Right: Admin Profile Dropdown */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            className="inline-flex h-10 items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-left transition-colors hover:bg-[#F7F9FA] cursor-pointer"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#075B6B] text-[12px] font-semibold text-white">
              {displayInitial}
            </span>
            <span className="hidden max-w-[170px] truncate text-[13px] font-medium text-[#193442] sm:block">
              {displayEmail}
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg"
            >
              <div className="border-b border-[#E2E8F0] px-3 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Administrator
                </p>
                <p className="mt-0.5 truncate text-[13px] font-medium text-[#193442]">
                  {displayEmail}
                </p>
              </div>
              <div className="py-1">
                <Link
                  role="menuitem"
                  href="/admin/dashboard"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#193442] transition-colors hover:bg-[#E8F7F5] hover:text-[#075B6B]"
                >
                  <UserRound className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  role="menuitem"
                  href="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#193442] transition-colors hover:bg-[#E8F7F5] hover:text-[#075B6B]"
                >
                  <Settings className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                  <span>Clinic Settings</span>
                </Link>
                <Link
                  role="menuitem"
                  href="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#193442] transition-colors hover:bg-[#E8F7F5] hover:text-[#075B6B]"
                >
                  <ExternalLink className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                  <span>View Public Website</span>
                </Link>
              </div>
              <div className="border-t border-[#E2E8F0] pt-1">
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onSignOut();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#DC2626] transition-colors hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

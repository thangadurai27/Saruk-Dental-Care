"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Clock, MapPin, Menu, Phone, X } from "lucide-react";
import { SarukLogo } from "@/components/brand/SarukLogo";
import { Container } from "@/components/layout/PageContainer";
import { cn } from "@/lib/utils";
import type { SocialLinks } from "@/types/database";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/doctors", label: "Doctors" },
  { href: "/gallery", label: "Gallery" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export interface NavbarProps {
  clinicName: string;
  phone: string;
  weekdayHours: string;
  sundayHours: string;
  socialLinks?: SocialLinks;
  logoUrl?: string | null;
}

export function Navbar({
  clinicName,
  phone,
  weekdayHours,
  sundayHours,
  logoUrl,
}: NavbarProps) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = React.useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCEAE8] bg-white">
      {/* Level 1: Top Utility Bar (Phone, Opening Hours, Location) */}
      <div className="bg-[#07566A] text-white text-[12.5px] sm:text-[13px]">
        <Container className="flex items-center justify-between gap-x-4 py-2">
          <div className="flex items-center gap-x-5">
            <a
              href={phoneHref}
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#F3FAF9] transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#5EEAD4] shrink-0" aria-hidden="true" />
              <span>{phone}</span>
            </a>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-white/90">
              <Clock className="h-3.5 w-3.5 text-[#5EEAD4] shrink-0" aria-hidden="true" />
              <span>
                Mon–Sat: {weekdayHours} | Sun: {sundayHours}
              </span>
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-white/90 sm:hidden">
            <Clock className="h-3.5 w-3.5 text-[#5EEAD4] shrink-0" aria-hidden="true" />
            <span>Open 7 Days</span>
          </span>

          <p className="hidden md:inline-flex items-center gap-1.5 text-white/90">
            <MapPin className="h-3.5 w-3.5 text-[#5EEAD4] shrink-0" aria-hidden="true" />
            <span>Kinathukadavu, Tamil Nadu 642109</span>
          </p>
        </Container>
      </div>

      {/* Level 2: Main Navigation */}
      <Container className="flex h-[72px] items-center justify-between gap-3">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-3 lg:flex-none">
          {logoUrl ? (
            <>
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#DCEAE8] bg-white">
                <Image
                  src={logoUrl}
                  alt={`${clinicName} logo`}
                  fill
                  sizes="40px"
                  className="object-contain p-0.5"
                />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[16px] font-bold tracking-tight text-[#0C2D48] sm:text-[18px]">
                  {clinicName}
                </span>
                <span className="mt-0.5 block truncate text-[10px] font-semibold uppercase tracking-[0.07em] text-[#0D9488] sm:text-[10.5px] sm:tracking-[0.09em]">
                  Healthy Smile • Better Life
                </span>
              </span>
            </>
          ) : (
            <SarukLogo
              name={clinicName}
              tagline="Healthy Smile • Better Life"
              tone="light"
              markVariant="badge"
              size="default"
              className="max-w-full"
            />
          )}
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-lg px-2.5 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap xl:px-3.5 xl:text-[14px]",
                  isActive
                    ? "bg-[#F3FAF9] text-[#07566A]"
                    : "text-[#123247] hover:bg-[#F3FAF9] hover:text-[#008F8F]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center shrink-0">
          <Link
            href="/appointment"
            className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#008F8F] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#07566A] xl:h-11 xl:px-5 xl:text-[14px]"
          >
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Book Appointment</span>
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#DCEAE8] bg-white text-[#123247] hover:bg-[#F3FAF9] lg:hidden cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </Container>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile Primary"
          className="border-t border-[#DCEAE8] bg-white pb-5 pt-3 lg:hidden"
        >
          <Container>
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpenPath(null)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-12 items-center rounded-lg px-3.5 py-2.5 text-[15px] font-semibold transition-colors",
                        isActive
                          ? "bg-[#F3FAF9] text-[#07566A]"
                          : "text-[#123247] hover:bg-[#F3FAF9]"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 grid gap-2.5 border-t border-[#DCEAE8] pt-4">
              <Link
                href="/appointment"
                onClick={() => setOpenPath(null)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[15px] font-semibold text-white hover:bg-[#07566A]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
              <a
                href={phoneHref}
                onClick={() => setOpenPath(null)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#008F8F] bg-white px-5 text-[15px] font-semibold text-[#07566A] hover:bg-[#F3FAF9]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {phone}</span>
              </a>
            </div>
          </Container>
        </nav>
      )}
    </header>
  );
}

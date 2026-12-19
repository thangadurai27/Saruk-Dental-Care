import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { SarukLogo } from "@/components/brand/SarukLogo";
import {
  FacebookIcon,
  InstagramIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from "@/components/icons/DentalIcons";
import { BackToTopButton } from "@/components/layout/BackToTopButton";
import { Container } from "@/components/layout/PageContainer";
import { VERIFIED_CLINIC_INFO } from "@/config/clinic";
import { getPublishedServices } from "@/lib/data";
import type { ClinicSettings } from "@/types/database";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/doctors", label: "Doctors" },
  { href: "/gallery", label: "Gallery" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact Us" },
] as const;

function FooterServicesSkeleton() {
  return (
    <ul className="space-y-2.5" aria-busy="true" aria-label="Loading services">
      {[1, 2, 3, 4, 5].map((i) => (
        <li key={i} className="h-4 w-36 animate-pulse rounded bg-white/10" />
      ))}
    </ul>
  );
}

async function FooterServicesList() {
  const services = await getPublishedServices();
  const availableServices = services
    .filter((service) => service.is_published && service.status === "available")
    .slice(0, 6);

  if (availableServices.length === 0) {
    return (
      <div className="space-y-2.5 text-[14px] text-white/80">
        <p className="leading-relaxed">
          Explore our dental care categories and treatment enquiries.
        </p>
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 font-semibold text-[#5EEAD4] transition-colors hover:text-white"
        >
          <span>View Services</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-2.5 text-[14px]">
      {availableServices.map((service) => (
        <li key={service.id}>
          <Link
            href={`/services/${service.slug}`}
            className="group inline-flex items-center gap-2 text-white/85 transition-colors hover:text-white"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5EEAD4]/65 transition-colors group-hover:bg-[#5EEAD4]" />
            <span className="underline-offset-4 group-hover:underline">
              {service.title}
            </span>
          </Link>
        </li>
      ))}
      <li className="pt-1">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#5EEAD4] transition-colors hover:text-white"
        >
          <span>All Dental Services</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </li>
    </ul>
  );
}

export function Footer({ settings }: { settings: ClinicSettings }) {
  const cleanPhone = settings.phone.replace(/[^\d+]/g, "") || "+918508006117";
  const phoneHref = `tel:${cleanPhone}`;
  const cleanWhatsapp =
    settings.whatsapp_number.replace(/[^\d]/g, "") ||
    VERIFIED_CLINIC_INFO.whatsappNumber;
  const whatsappDirectUrl = `https://wa.me/${cleanWhatsapp}`;
  const mapsDirectionsUrl =
    settings.social_links?.google_maps?.trim() ||
    VERIFIED_CLINIC_INFO.googleMapsDirectUrl;
  const mapsListingUrl = VERIFIED_CLINIC_INFO.googleMapsListingUrl;

  const socialLinks = settings.social_links;
  const hasSocial = Boolean(
    socialLinks?.facebook?.trim() ||
      socialLinks?.instagram?.trim() ||
      socialLinks?.youtube?.trim()
  );

  return (
    <footer className="bg-[#07566A] text-white">
      <div
        className="h-1 w-full bg-gradient-to-r from-[#07566A] via-[#0D9488] to-[#5EEAD4]/60"
        aria-hidden="true"
      />

      <Container className="pt-10 pb-24 md:pt-12 lg:pb-16">
        {/* Top Action Strip */}
        <div className="mb-10 flex flex-col justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-5 sm:px-7 md:flex-row md:items-center">
          <div className="space-y-1">
            <h2 className="font-serif text-[20px] font-bold tracking-tight text-white sm:text-[22px]">
              Ready for a Calm, Comfortable Dental Visit?
            </h2>
            <p className="text-[14px] text-white/80">
              Schedule an appointment or reach our Kinathukadavu clinic directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/appointment"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#007575]"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
            <a
              href={phoneHref}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Phone className="h-4 w-4 text-[#5EEAD4]" aria-hidden="true" />
              <span>{settings.phone}</span>
            </a>
          </div>
        </div>

        {/* Main 4-Column Structure */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Clinic Branding & Rating */}
          <div className="space-y-4 lg:col-span-4">
            {settings.logo_url ? (
              <Link href="/" className="inline-flex items-center gap-3">
                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white">
                  <Image
                    src={settings.logo_url}
                    alt={`${settings.clinic_name} logo`}
                    fill
                    sizes="44px"
                    className="object-contain p-1"
                  />
                </span>
                <span className="leading-tight">
                  <span className="block text-[18px] font-bold tracking-tight text-white">
                    {settings.clinic_name}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#5EEAD4]">
                    HEALTHY SMILE • BETTER LIFE
                  </span>
                </span>
              </Link>
            ) : (
              <Link href="/" className="inline-block">
                <SarukLogo
                  name={settings.clinic_name}
                  tagline="HEALTHY SMILE • BETTER LIFE"
                  tone="dark"
                  size="default"
                />
              </Link>
            )}

            <p className="max-w-sm text-[14px] leading-[1.65] text-white/80">
              Gentle, transparent, and patient-focused oral healthcare serving
              Kinathukadavu and surrounding communities.
            </p>

            <a
              href={mapsListingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:border-[#5EEAD4]/50 hover:bg-white/15"
            >
              <Star
                className="h-4 w-4 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              <span>
                {settings.google_rating} / 5 ({settings.google_review_count}{" "}
                Google Reviews)
              </span>
              <ExternalLink
                className="h-3.5 w-3.5 text-[#5EEAD4]"
                aria-hidden="true"
              />
            </a>

            {hasSocial && (
              <div className="flex items-center gap-2.5 pt-1">
                {socialLinks?.facebook?.trim() && (
                  <a
                    href={socialLinks.facebook.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Saruk Dental Care on Facebook"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition-colors hover:border-[#5EEAD4]/50 hover:bg-white/20"
                  >
                    <FacebookIcon className="h-4 w-4" />
                  </a>
                )}
                {socialLinks?.instagram?.trim() && (
                  <a
                    href={socialLinks.instagram.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Saruk Dental Care on Instagram"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition-colors hover:border-[#5EEAD4]/50 hover:bg-white/20"
                  >
                    <InstagramIcon className="h-4 w-4" />
                  </a>
                )}
                {socialLinks?.youtube?.trim() && (
                  <a
                    href={socialLinks.youtube.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Saruk Dental Care on YouTube"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition-colors hover:border-[#5EEAD4]/50 hover:bg-white/20"
                  >
                    <YouTubeIcon className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links */}
          <nav aria-label="Footer Quick Links" className="space-y-4 lg:col-span-2">
            <h3 className="text-[12.5px] font-bold uppercase tracking-wider text-[#5EEAD4]">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Our Services */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="text-[12.5px] font-bold uppercase tracking-wider text-[#5EEAD4]">
              Our Services
            </h3>
            <Suspense fallback={<FooterServicesSkeleton />}>
              <FooterServicesList />
            </Suspense>
          </div>

          {/* Column 4: Visit & Opening Hours */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="text-[12.5px] font-bold uppercase tracking-wider text-[#5EEAD4]">
              Clinic Address &amp; Hours
            </h3>

            <div className="space-y-3 text-[14px] text-white/85">
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#5EEAD4]"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-medium text-white">
                    {VERIFIED_CLINIC_INFO.shortAddress}, India
                  </p>
                  <p className="leading-relaxed text-white/80">
                    {settings.address}
                  </p>
                  <a
                    href={mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-0.5 text-[13px] font-semibold text-[#5EEAD4] transition-colors hover:text-white"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#5EEAD4]"
                  aria-hidden="true"
                />
                <div className="space-y-0.5 text-[13.5px]">
                  <p>
                    <span className="font-medium text-white">Mon–Sat:</span>{" "}
                    {settings.opening_hours.monday}
                  </p>
                  <p>
                    <span className="font-medium text-white">Sunday:</span>{" "}
                    {settings.opening_hours.sunday}
                  </p>
                </div>
              </div>

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-3.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#007575]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp: {settings.phone}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-[13px] text-white/80 sm:flex-row">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} {settings.clinic_name}. All Rights
            Reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/privacy"
              className="text-white/75 transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link
              href="/admin/login"
              className="text-white/75 transition-colors hover:text-white"
            >
              Staff Portal
            </Link>
            <BackToTopButton />
          </div>
        </div>
      </Container>
    </footer>
  );
}

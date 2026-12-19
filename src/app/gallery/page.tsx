import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { Container, Section } from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { getClinicSettings, getPublishedGallery } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Saruk Dental Care Clinic Photos | Gallery",
  description:
    "View photos of Saruk Dental Care in Kinathukadavu — our treatment room, dental chair, consultation area, and reception lounge.",
  alternates: { canonical: "/gallery" },
  openGraph: {
    title: "Saruk Dental Care Clinic Photos | Gallery",
    description:
      "Explore our dental clinic interior, treatment spaces, and equipment in Kinathukadavu, Tamil Nadu.",
    url: "/gallery",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Saruk Dental Care Clinic Photos | Gallery",
    description:
      "Photos of Saruk Dental Care in Kinathukadavu, Tamil Nadu.",
  },
};

export default async function GalleryPage() {
  const [settings, items] = await Promise.all([
    getClinicSettings(),
    getPublishedGallery(),
  ]);

  return (
    <PublicShell settings={settings}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
        ]}
      />
      {/* SECTION 1 – HERO */}
      <section className="border-b border-[#DCEAE8] bg-[#EAF7F5] py-11 md:py-16">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F] sm:text-[13px]">
                OUR GALLERY
              </p>

              <h1 className="font-serif text-[34px] font-bold leading-[1.12] tracking-tight text-[#123247] sm:text-[42px] lg:text-[48px]">
                Inside {settings.clinic_name}
              </h1>

              <p className="max-w-xl text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                Explore our clinic environment, dental equipment and treatment spaces.
                View photographs shared by Saruk Dental Care.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-white shadow-sm">
                <Image
                  src="/images/gallery/gallery-hero.webp"
                  alt="Illustrative modern dental clinic treatment room"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* SECTION 2 & 3 – FILTERS & GALLERY GRID */}
      <Section variant="white">
        <Container>
          <GalleryGrid items={items} />
        </Container>
      </Section>

      {/* SECTION 4 – FINAL CTA */}
      <Section variant="white" className="pt-0">
        <Container>
          <div className="flex flex-col justify-between gap-6 rounded-2xl bg-[#07566A] p-6 text-white sm:p-8 md:flex-row md:items-center lg:px-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#07566A] sm:h-24 sm:w-24">
                <Image
                  src="/images/gallery/gallery-tooth-illustration.webp"
                  alt="3D glossy tooth illustration"
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-serif text-[26px] font-bold leading-tight tracking-tight text-white lg:text-[32px]">
                  Your Smile, Our Priority
                </h2>
                <p className="max-w-xl text-[15px] leading-[1.6] text-white/90 sm:text-base">
                  Experience a welcoming environment and caring dental support at{" "}
                  {settings.clinic_name}.
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                href="/appointment"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-[14px] font-semibold text-[#07566A] transition-colors hover:bg-[#EAF7F5] sm:text-[15px]"
              >
                <CalendarCheck className="h-4 w-4 text-[#008F8F]" aria-hidden="true" />
                <span>Book Appointment</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </PublicShell>
  );
}

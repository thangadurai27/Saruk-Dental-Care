import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Eye,
  Gem,
  HeartHandshake,
  MessageSquareText,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/DentalIcons";
import { Container, Section } from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { getWhatsAppUrl, VERIFIED_CLINIC_INFO } from "@/config/clinic";
import { getClinicSettings } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Saruk Dental Care in Kinathukadavu",
  description:
    "Learn about Saruk Dental Care in Kinathukadavu, near Pollachi — our patient-first values, clinical hygiene standards, and transparent approach to dental care.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Saruk Dental Care in Kinathukadavu",
    description:
      "Learn about Saruk Dental Care in Kinathukadavu, Tamil Nadu — serving patients across Kinathukadavu and nearby Pollachi.",
    url: "/about",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Saruk Dental Care in Kinathukadavu",
    description:
      "Patient-first dental care in Kinathukadavu near Pollachi, Tamil Nadu.",
  },
};

const WHY_CHOOSE_ITEMS = [
  {
    icon: HeartHandshake,
    title: "Patient-Focused Approach",
  },
  {
    icon: MessageSquareText,
    title: "Clear Communication",
  },
  {
    icon: ShieldCheck,
    title: "Clean & Safe Practices",
  },
  {
    icon: Users,
    title: "Personalized Guidance",
  },
] as const;

const APPROACH_POINTS = [
  "Understanding patient needs",
  "Explaining treatment options clearly",
  "Transparent communication",
  "Encouraging preventive dental care",
] as const;

export default async function AboutPage() {
  const settings = await getClinicSettings();
  const whatsappUrl = getWhatsAppUrl(
    VERIFIED_CLINIC_INFO.whatsappDefaultMessage,
    settings.whatsapp_number
  );

  const pillars = [
    {
      icon: Target,
      title: "Our Mission",
      description:
        settings.about_mission ||
        "To deliver ethical, compassionate and effective dental care.",
    },
    {
      icon: Eye,
      title: "Our Vision",
      description:
        settings.about_vision ||
        "To be a trusted dental clinic in Kinathukadavu.",
    },
    {
      icon: Gem,
      title: "Our Values",
      description:
        settings.about_values ||
        "Integrity, transparency, patient care and clear communication.",
    },
    {
      icon: HeartHandshake,
      title: "Our Clinic Environment",
      description:
        settings.about_environment ||
        "Supporting long-term oral health through clear guidance and responsible care.",
    },
  ];

  return (
    <PublicShell settings={settings}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ]}
      />
      {/* SECTION 1 – HERO */}
      <section className="border-b border-[#DCEAE8] bg-gradient-to-b from-[#EAF7F5] to-[#F5FBFA] py-12 md:py-16 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-wider text-[#008F8F] sm:text-[13px]">
                <span>ABOUT {settings.clinic_name.toUpperCase()}</span>
              </p>

              <h1 className="font-serif text-[34px] font-bold leading-[1.12] tracking-tight text-[#123247] sm:text-[42px] lg:text-[50px]">
                Gentle, Transparent Dental Care for Kinathukadavu
              </h1>

              <p className="max-w-xl text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                {settings.about_intro}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/appointment"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] sm:text-[15px]"
                >
                  <CalendarCheck className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                  <span>Book Appointment</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#DCEAE8] bg-white px-5 text-[14px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F] hover:bg-[#EAF7F5]/60 sm:text-[15px]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#008F8F]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DCEAE8] bg-white shadow-sm">
                <Image
                  src="/images/about/about-clinic-hero.webp"
                  alt="Modern sunlit dental treatment room with teal dental chair at Saruk Dental Care"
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

      {/* SECTION 2 – MISSION, VISION, VALUES AND COMMITMENT */}
      <Section variant="white">
        <Container>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="flex h-full flex-col items-center rounded-2xl border border-[#DCEAE8] bg-white p-6 text-center shadow-xs"
                >
                  <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF7F5] text-[#008F8F]">
                    <Icon className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />
                  </span>
                  <h2 className="font-serif text-[19px] font-bold leading-snug text-[#123247]">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#526575]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* SECTION 3 – WHY CHOOSE SARUK DENTAL CARE? */}
      <section className="border-y border-[#DCEAE8] bg-[#EAF7F5] py-12 md:py-16 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-4 lg:col-span-5">
              <p className="inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-wider text-[#008F8F] sm:text-[13px]">
                <span>WHY CHOOSE US</span>
              </p>

              <h2 className="font-serif text-[28px] font-bold leading-[1.18] tracking-tight text-[#123247] lg:text-[34px]">
                Listening First, Explaining Clearly
              </h2>

              <p className="text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                We take the time to understand your needs, explain your options and
                provide clear guidance throughout your dental care journey.
              </p>

              <div className="pt-1">
                <Link
                  href="/appointment"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] sm:text-[15px]"
                >
                  <span>Book Appointment</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#CDE2DF]">
                {WHY_CHOOSE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex flex-col items-center rounded-xl bg-white/75 p-4 text-center sm:rounded-none sm:bg-transparent sm:px-4 sm:py-3"
                    >
                      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#008F8F] shadow-2xs sm:bg-transparent sm:shadow-none">
                        <Icon className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <h3 className="text-[15px] font-semibold leading-snug text-[#123247]">
                        {item.title}
                      </h3>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* SECTION 4 – OUR APPROACH TO PATIENT CARE */}
      <Section variant="white">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DCEAE8] bg-[#F3FAF9]">
                <Image
                  src="/images/about/about-patient-care.webp"
                  alt="Friendly dentist consulting with a patient at Saruk Dental Care"
                  fill
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="space-y-5 lg:col-span-6">
              <p className="inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-wider text-[#008F8F] sm:text-[13px]">
                <span>OUR APPROACH</span>
              </p>

              <h2 className="font-serif text-[28px] font-bold leading-[1.18] tracking-tight text-[#123247] lg:text-[34px]">
                Healthy Smiles, Brighter Tomorrow
              </h2>

              <p className="text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                {settings.care_philosophy ||
                  "Every visit at Saruk Dental Care begins with listening attentively, explaining findings in clear everyday language, and guiding you respectfully toward lasting oral health."}
              </p>

              <ul className="space-y-3 pt-1">
                {APPROACH_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-3 text-[15px] font-medium text-[#123247]">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF7F5] text-[#008F8F]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] sm:text-[15px]"
                >
                  <span>Contact Us</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* SECTION 5 – FINAL CALL TO ACTION */}
      <section className="border-t border-[#DCEAE8] bg-[#EAF7F5] py-12 md:py-14">
        <Container>
          <div className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#DCEAE8] bg-white p-6 sm:p-8 md:grid-cols-12 lg:p-10">
            <div className="space-y-4 md:col-span-8">
              <h2 className="font-serif text-[27px] font-bold leading-[1.2] tracking-tight text-[#123247] lg:text-[32px]">
                Your Smile Deserves Gentle Care
              </h2>
              <p className="max-w-xl text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                Take the first step towards better oral health. Contact Saruk Dental Care
                to enquire about an appointment.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/appointment"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] sm:text-[15px]"
                >
                  <CalendarCheck className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                  <span>Book Appointment</span>
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#DCEAE8] bg-white px-5 text-[14px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F] hover:bg-[#EAF7F5]/60 sm:text-[15px]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#008F8F]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="flex justify-center md:col-span-4 md:justify-end">
              <div className="relative h-36 w-36 overflow-hidden rounded-2xl border border-[#DCEAE8] bg-[#EAF7F5] sm:h-44 sm:w-44">
                <Image
                  src="/images/about/about-dental-care.webp"
                  alt="3D tooth illustration representing gentle preventive dental care"
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>
    </PublicShell>
  );
}

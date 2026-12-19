import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { ToothConsultationIcon } from "@/components/icons/DentalIcons";
import { Container, Section } from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/badge";
import { getActiveDoctors, getClinicSettings } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dentist in Kinathukadavu | Our Doctors",
  description:
    "Meet the dental team at Saruk Dental Care in Kinathukadavu, near Pollachi. View verified qualifications and book a consultation.",
  alternates: { canonical: "/doctors" },
  openGraph: {
    title: "Dentist in Kinathukadavu | Saruk Dental Care",
    description:
      "Meet our dental professionals at Saruk Dental Care in Kinathukadavu, Tamil Nadu.",
    url: "/doctors",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dentist in Kinathukadavu | Saruk Dental Care",
    description:
      "Verified dental professionals at Saruk Dental Care in Kinathukadavu near Pollachi.",
  },
};

export default async function DoctorsPage() {
  const [settings, doctors] = await Promise.all([
    getClinicSettings(),
    getActiveDoctors(),
  ]);

  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`;

  return (
    <PublicShell settings={settings}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Doctors", path: "/doctors" },
        ]}
      />
      {/* SECTION 1 – HERO */}
      <section className="border-b border-[#DCEAE8] bg-[#EAF7F5] py-11 md:py-16">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F] sm:text-[13px]">
                OUR DOCTORS
              </p>

              <h1 className="font-serif text-[34px] font-bold leading-[1.12] tracking-tight text-[#123247] sm:text-[42px] lg:text-[48px]">
                Doctors at {settings.clinic_name}
              </h1>

              <p className="max-w-xl text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                Our dedicated dental team is committed to providing gentle, transparent
                and patient-focused dental care.
              </p>

              <div className="pt-1">
                <Link
                  href="/appointment"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] sm:text-[15px]"
                >
                  <CalendarCheck className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                  <span>Book Appointment</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-white shadow-sm">
                <Image
                  src="/images/doctors/doctors-hero.webp"
                  alt="Dental practitioner with a mirror in Saruk Dental Care clinic"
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

      {/* SECTION 2 – DOCTOR PROFILES */}
      <Section variant="white">
        <Container className="space-y-10 md:space-y-12">
          <div className="mx-auto max-w-2xl space-y-2.5 text-center">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F] sm:text-[13px]">
              OUR DENTAL TEAM
            </p>
            <h2 className="font-serif text-[30px] font-bold leading-[1.2] tracking-tight text-[#123247] lg:text-[34px]">
              Meet Our Dental Professionals
            </h2>
            <p className="text-[15px] leading-[1.65] text-[#526575] sm:text-base">
              Get to know the dental team committed to your oral health and patient care.
            </p>
          </div>

          {doctors.length > 0 ? (
            <div
              className={
                doctors.length === 1
                  ? "mx-auto max-w-3xl"
                  : "grid grid-cols-1 gap-6 lg:grid-cols-2"
              }
            >
              {doctors.map((doctor) => (
                <article
                  key={doctor.id}
                  className="flex h-full flex-col gap-5 rounded-2xl border border-[#DCEAE8] bg-white p-5 shadow-2xs transition-colors hover:border-[#008F8F]/50 sm:flex-row sm:items-stretch sm:gap-6 sm:p-6"
                >
                  {/* LEFT SIDE: Exact 4:5 Portrait Photograph */}
                  <div className="w-full shrink-0 sm:w-48 md:w-52">
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-[#EAF7F5]">
                      <Image
                        src={doctor.image_url || "/images/doctor/doctor-profile.webp"}
                        alt={doctor.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 210px"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  {/* RIGHT SIDE: Verified Profile Details */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-[23px] font-bold leading-snug text-[#123247] lg:text-[25px]">
                        {doctor.name}
                      </h3>

                      {doctor.qualification && (
                        <p className="text-[15px] font-semibold text-[#008F8F] sm:text-base">
                          {doctor.qualification}
                        </p>
                      )}

                      {doctor.description && (
                        <p className="mt-2.5 text-[15px] leading-[1.6] text-[#526575]">
                          {doctor.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 space-y-3 border-t border-[#DCEAE8] pt-4">
                      {(doctor.specialization || doctor.experience) && (
                        <ul className="space-y-2 text-[14px] text-[#123247] sm:text-[15px]">
                          {doctor.specialization && (
                            <li className="flex items-center gap-2.5">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF7F5] text-[#008F8F]">
                                <ToothConsultationIcon className="h-4 w-4" />
                              </span>
                              <span>{doctor.specialization}</span>
                            </li>
                          )}
                          {doctor.experience && (
                            <li className="flex items-center gap-2.5">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF7F5] text-[#008F8F]">
                                <ShieldCheck className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                              </span>
                              <span>
                                {doctor.experience.toLowerCase().includes("exp") ||
                                doctor.experience.toLowerCase().includes("year")
                                  ? doctor.experience
                                  : `Experience: ${doctor.experience}`}
                              </span>
                            </li>
                          )}
                        </ul>
                      )}

                      <div className="pt-1">
                        <Link
                          href="/appointment"
                          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#008F8F] bg-white px-4 text-[14px] font-semibold text-[#07566A] transition-colors hover:bg-[#008F8F] hover:text-white"
                        >
                          <span>Book Consultation</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-4xl rounded-2xl border border-[#DCEAE8] bg-[#EAF7F5]/60 p-6 sm:p-8">
              <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
                <div className="md:col-span-4">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-white">
                    <Image
                      src="/images/doctor/doctor-profile.webp"
                      alt="Neutral dentist profile placeholder illustration"
                      fill
                      sizes="(max-width: 768px) 100vw, 280px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="space-y-4 md:col-span-8">
                  <Badge variant="warning">Pending Clinic Confirmation</Badge>
                  <h3 className="font-serif text-[25px] font-bold text-[#123247]">
                    Doctor Profiles Coming Soon
                  </h3>
                  <p className="max-w-2xl text-[15px] leading-[1.65] text-[#526575]">
                    Doctor names, dental qualifications, and specializations are published
                    directly once verified and activated by {settings.clinic_name}.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      href="/appointment"
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white hover:bg-[#07566A]"
                    >
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      <span>Request Consultation</span>
                    </Link>
                    <a
                      href={phoneHref}
                      className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#008F8F] bg-white px-5 text-[14px] font-semibold text-[#07566A] hover:bg-[#EAF7F5]"
                    >
                      <Phone className="h-4 w-4 text-[#008F8F]" aria-hidden="true" />
                      <span>Call {settings.phone}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Container>
      </Section>

      {/* SECTION 3 – APPOINTMENT CTA */}
      <Section variant="white" className="pt-0">
        <Container>
          <div className="flex flex-col justify-between gap-6 rounded-2xl bg-[#07566A] p-6 text-white sm:p-8 md:flex-row md:items-center lg:px-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#07566A] sm:h-24 sm:w-24">
                <Image
                  src="/images/doctors/dental-care-illustration.webp"
                  alt="3D white tooth illustration"
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-serif text-[26px] font-bold leading-tight tracking-tight text-white lg:text-[32px]">
                  Your Smile in Expert Hands
                </h2>
                <p className="max-w-xl text-[15px] leading-[1.6] text-white/90 sm:text-base">
                  Book an appointment and experience gentle, professional dental care.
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

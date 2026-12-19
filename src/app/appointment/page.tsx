import type { Metadata } from "next";
import { Clock, MapPin, Phone } from "lucide-react";
import { AppointmentForm } from "@/components/appointment/AppointmentForm";
import { WhatsAppIcon } from "@/components/icons/DentalIcons";
import { Container, Section } from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { OPENING_HOURS_LIST, getWhatsAppUrl } from "@/config/clinic";
import { getClinicSettings, getPublishedServices } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Book a Dental Appointment in Kinathukadavu",
  description:
    "Request a dental appointment online at Saruk Dental Care in Kinathukadavu near Pollachi. Open 7 days a week.",
  alternates: { canonical: "/appointment" },
  openGraph: {
    title: "Book a Dental Appointment | Saruk Dental Care Kinathukadavu",
    description:
      "Submit an online appointment request to Saruk Dental Care in Kinathukadavu, Tamil Nadu.",
    url: "/appointment",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Book a Dental Appointment | Saruk Dental Care Kinathukadavu",
    description:
      "Request your dental visit at Saruk Dental Care in Kinathukadavu.",
  },
};

export default async function AppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const [settings, publishedServices] = await Promise.all([
    getClinicSettings(),
    getPublishedServices(),
  ]);

  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`;
  const whatsappUrl = getWhatsAppUrl(undefined, settings.whatsapp_number);

  return (
    <PublicShell settings={settings}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Book Appointment", path: "/appointment" },
        ]}
      />
      <Section variant="tint" className="border-t-0">
        <Container className="space-y-4">
          <p className="text-[13px] font-bold uppercase tracking-wider text-[#008F8F]">
            Online Appointment Request
          </p>
          <h1
            id="appointment-form-heading"
            className="font-serif text-[36px] font-bold leading-[1.15] tracking-tight text-[#123247] lg:text-[48px]"
          >
            Request an Appointment
          </h1>
          <p className="max-w-2xl text-[15px] leading-[1.65] text-[#526575] sm:text-base">
            Select your preferred date and time window. This submits a request to our reception team, who will contact you to confirm slot availability.
          </p>
        </Container>
      </Section>

      <Section variant="white">
        <Container>
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <AppointmentForm
                clinicName={settings.clinic_name}
                phone={settings.phone}
                whatsappNumber={settings.whatsapp_number}
                publishedServices={publishedServices.map(({ id, title, slug, status }) => ({
                  id,
                  title,
                  slug,
                  status,
                }))}
                initialServiceSlug={service}
              />
            </div>

            <aside className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-[#DCEAE8] bg-[#F3FAF9] p-6 space-y-4">
                <h2 className="flex items-center gap-2 font-serif text-[18px] font-bold text-[#123247]">
                  <Clock className="h-5 w-5 text-[#008F8F]" aria-hidden="true" />
                  <span>Clinic Working Hours</span>
                </h2>
                <ul className="space-y-2 text-[15px]">
                  {OPENING_HOURS_LIST.map((day) => (
                    <li
                      key={day.key}
                      className="flex justify-between gap-2 border-b border-[#DCEAE8] pb-2 last:border-0 last:pb-0"
                    >
                      <span className="font-semibold text-[#123247]">{day.label}</span>
                      <span className="text-[#526575] whitespace-nowrap">
                        {settings.opening_hours[day.key]}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#DCEAE8] bg-white p-6 space-y-4">
                <h2 className="font-serif text-[18px] font-bold text-[#123247]">
                  Prefer Direct Contact?
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#526575]">
                  For urgent dental concerns or quick slot checks, call or message us directly.
                </p>
                <div className="space-y-2.5">
                  <a
                    href={phoneHref}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-4 text-[14px] font-semibold text-white hover:bg-[#07566A]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call {settings.phone}</span>
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 text-[14px] font-semibold text-white hover:bg-[#166534]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Enquire via WhatsApp</span>
                  </a>
                </div>
                <div className="flex items-start gap-2.5 border-t border-[#DCEAE8] pt-3 text-[14px] text-[#526575]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#008F8F] mt-1" aria-hidden="true" />
                  <span>{settings.address}</span>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </Section>
    </PublicShell>
  );
}

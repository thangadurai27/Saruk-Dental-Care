import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { getClinicSettings } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Saruk Dental Care in Kinathukadavu — how appointment requests, contact enquiries, and patient reviews are handled.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy Policy | Saruk Dental Care",
    description:
      "How Saruk Dental Care handles patient appointment requests, enquiries, and review consent.",
    url: "/privacy",
    type: "website",
  },
};

export default async function PrivacyPage() {
  const settings = await getClinicSettings();
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`;

  return (
    <PublicShell settings={settings}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ]}
      />
      <Section variant="tint" className="border-t-0 py-10 md:py-14">
        <Container className="max-w-3xl space-y-3">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F]">
            Legal &amp; Patient Trust
          </p>
          <h1 className="font-serif text-[32px] font-bold leading-[1.15] text-[#123247] sm:text-[40px]">
            Privacy Policy
          </h1>
          <p className="text-[15px] leading-relaxed text-[#526575]">
            {settings.clinic_name} respects your privacy and handles personal
            contact details responsibly.
          </p>
        </Container>
      </Section>

      <Section variant="white">
        <Container className="max-w-3xl space-y-8 text-[15px] leading-[1.75] text-[#526575]">
          <section className="space-y-2.5">
            <h2 className="font-serif text-[22px] font-bold text-[#123247]">
              1. Information You Provide
            </h2>
            <p>
              When you submit an appointment request, contact enquiry, or
              website review on {settings.clinic_name}, we collect only the
              information you enter in the form — such as your name, phone
              number, optional email address, preferred visit date and time, and
              your message.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-serif text-[22px] font-bold text-[#123247]">
              2. How Information Is Used
            </h2>
            <p>
              Appointment and contact details are used solely by our clinic team
              to respond to your enquiry, confirm appointment availability, and
              communicate about your visit. Website-submitted patient reviews are
              only displayed publicly after explicit patient consent and admin
              moderation.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-serif text-[22px] font-bold text-[#123247]">
              3. Data Protection &amp; Access
            </h2>
            <p>
              Appointment requests and contact enquiries are stored privately in
              our clinic database with access restricted to authorized clinic
              administrators. We do not sell or rent your personal contact
              details to third parties.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-serif text-[22px] font-bold text-[#123247]">
              4. Contact Us About Your Data
            </h2>
            <p>
              If you would like to update or remove an enquiry or published
              website review, please call{" "}
              <a
                href={phoneHref}
                className="font-semibold text-[#008F8F] hover:underline"
              >
                {settings.phone}
              </a>{" "}
              or visit our{" "}
              <Link
                href="/contact"
                className="font-semibold text-[#008F8F] hover:underline"
              >
                Contact page
              </Link>
              .
            </p>
          </section>
        </Container>
      </Section>
    </PublicShell>
  );
}

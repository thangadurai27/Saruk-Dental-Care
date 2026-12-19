import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, HelpCircle } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/DentalIcons";
import { Container, Section } from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { BreadcrumbJsonLd, FaqJsonLd } from "@/components/seo/JsonLd";
import { ServiceImage } from "@/components/services/ServiceImage";
import { ServiceStatusBadge } from "@/components/services/ServiceStatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getWhatsAppUrl } from "@/config/clinic";
import { getClinicSettings, getPublishedServiceBySlug } from "@/lib/data";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) {
    return { title: "Service Information" };
  }
  const seoTitle = `${service.title} in Kinathukadavu | Saruk Dental Care`;
  const seoDescription =
    service.short_description ||
    service.overview ||
    `Learn about ${service.title} at Saruk Dental Care in Kinathukadavu, near Pollachi. Call +91 85080 06117 or request an appointment online.`;

  return {
    title: { absolute: seoTitle },
    description: seoDescription,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url: `/services/${service.slug}`,
      type: "website",
      ...(service.image_url ? { images: [{ url: service.image_url }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, service] = await Promise.all([
    getClinicSettings(),
    getPublishedServiceBySlug(slug),
  ]);

  if (!service) {
    notFound();
  }

  const whatsappUrl = getWhatsAppUrl(
    `Hello ${settings.clinic_name}, I would like to enquire about ${service.title}.`,
    settings.whatsapp_number
  );

  return (
    <PublicShell settings={settings}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${service.slug}` },
        ]}
      />
      {service.faqs && service.faqs.length > 0 && (
        <FaqJsonLd items={service.faqs} />
      )}
      <Section variant="tint" className="border-t-0">
        <Container className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#008F8F] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Services</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <ServiceStatusBadge status={service.status} />
              {service.category && (
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F]">
                  {service.category}
                </span>
              )}
            </div>
            <h1 className="font-serif text-[34px] font-bold leading-[1.15] tracking-tight text-[#123247] lg:text-[46px]">
              {service.title}
            </h1>
            {(service.short_description || service.overview) && (
              <p className="text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                {service.short_description || service.overview}
              </p>
            )}
            <p className="text-[13.5px] font-medium text-[#07566A]">
              Provided at {settings.clinic_name} in Kinathukadavu — convenient
              for patients across Kinathukadavu and nearby Pollachi.{" "}
              <Link href="/doctors" className="underline underline-offset-4 hover:text-[#008F8F]">
                Meet our doctors
              </Link>{" "}
              or{" "}
              <Link href="/contact" className="underline underline-offset-4 hover:text-[#008F8F]">
                view clinic directions
              </Link>
              .
            </p>
          </div>
          <div className="lg:col-span-5">
            <ServiceImage
              src={service.image_url}
              alt={service.image_alt || service.title}
              priority
              sizes="(max-width: 1024px) 100vw, 460px"
              containerClassName="rounded-xl border border-[#DCEAE8] bg-white shadow-xs"
            />
          </div>
        </Container>
      </Section>

      <Section variant="white">
        <Container className="space-y-8">

          <Card>
            <CardHeader>
              <CardTitle>General Explanation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-[15px] leading-[1.65] text-[#526575] whitespace-pre-line">
              <p>{service.description || service.short_description}</p>
              <p className="rounded-lg border border-[#DCEAE8] bg-[#F3FAF9] p-4 text-[14px] text-[#07566A]">
                Clinical suitability, duration, and personalized options are determined by the dentist during an in-person consultation.
              </p>
            </CardContent>
          </Card>

          {Array.isArray(service.benefits) && service.benefits.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Key Considerations &amp; Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {service.benefits.map((benefit, index) => (
                    <li
                      key={`${benefit}-${index}`}
                      className="flex items-start gap-2.5 text-[15px] text-[#123247]"
                    >
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-[#008F8F] mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {Array.isArray(service.faqs) && service.faqs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-[#008F8F]" aria-hidden="true" />
                  <span>Common Questions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {service.faqs.map((faq, index) => (
                  <div
                    key={`${faq.question}-${index}`}
                    className="rounded-lg border border-[#DCEAE8] bg-[#F3FAF9] p-4"
                  >
                    <h3 className="text-[15px] font-semibold text-[#123247]">{faq.question}</h3>
                    <p className="mt-1.5 text-[15px] text-[#526575]">{faq.answer}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <div className="flex flex-col justify-between gap-4 rounded-xl bg-[#07566A] p-6 sm:p-8 text-white sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h2 className="font-serif text-xl font-bold text-white">
                Interested in {service.title}?
              </h2>
              <p className="text-[15px] text-white/85">
                Request an appointment for a personal dental consultation at {settings.clinic_name}.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/appointment?service=${service.slug}`}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white hover:bg-[#007575]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Request Appointment</span>
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-[14px] font-semibold text-[#123247] hover:bg-[#F3FAF9]"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#15803D]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </Container>
      </Section>
    </PublicShell>
  );
}

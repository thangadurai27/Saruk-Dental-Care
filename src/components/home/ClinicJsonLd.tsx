import { VERIFIED_CLINIC_INFO } from "@/config/clinic";
import { getSiteUrl } from "@/lib/site-url";
import type { ClinicSettings } from "@/types/database";

export function ClinicJsonLd({ settings }: { settings: ClinicSettings }) {
  const siteUrl = getSiteUrl();

  const sameAs = [
    VERIFIED_CLINIC_INFO.googleMapsListingUrl,
    settings.social_links?.facebook?.trim(),
    settings.social_links?.instagram?.trim(),
    settings.social_links?.youtube?.trim(),
  ].filter((url): url is string => Boolean(url));

  const clinicImage = settings.hero_image_url?.trim()
    ? settings.hero_image_url.trim()
    : `${siteUrl}/images/hero/hero-dental-patient.webp`;

  const clinicLogo = settings.logo_url?.trim()
    ? settings.logo_url.trim()
    : `${siteUrl}/images/brand/saruk-logo.png`;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Dentist", "Organization"],
        "@id": `${siteUrl}/#dentist`,
        name: settings.clinic_name,
        alternateName: "Saruk Dental Care Dental Clinic",
        legalName: settings.clinic_name,
        url: siteUrl,
        image: clinicImage,
        logo: {
          "@type": "ImageObject",
          url: clinicLogo,
        },
        telephone: settings.phone,
        hasMap: VERIFIED_CLINIC_INFO.googleMapsListingUrl,
        mainEntityOfPage: { "@id": `${siteUrl}/#webpage` },
        address: {
          "@type": "PostalAddress",
          streetAddress:
            "Kinathukadavu - Kattampatti Rd, above City Union Bank, near Kumaran Supermarket",
          addressLocality: "Kinathukadavu",
          addressRegion: "Tamil Nadu",
          postalCode: "642109",
          addressCountry: "IN",
        },
        areaServed: [
          {
            "@type": "City",
            name: "Kinathukadavu",
          },
          {
            "@type": "City",
            name: "Pollachi",
          },
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ],
            opens: "09:30",
            closes: "20:30",
          },
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Sunday"],
            opens: "09:30",
            closes: "17:30",
          },
        ],
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: "Saruk Dental Care",
        alternateName: siteUrl.includes("vercel.app")
          ? ["Saruk Dental Care Clinic", "saruk-dental-care.vercel.app"]
          : "Saruk Dental Care Clinic",
        publisher: { "@id": `${siteUrl}/#dentist` },
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/#webpage`,
        url: siteUrl,
        name: `${settings.clinic_name} | Dental Clinic in Kinathukadavu Near Pollachi`,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#dentist` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: clinicImage,
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

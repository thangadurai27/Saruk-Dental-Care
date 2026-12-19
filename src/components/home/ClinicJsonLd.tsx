import { VERIFIED_CLINIC_INFO } from "@/config/clinic";
import type { ClinicSettings } from "@/types/database";

export function ClinicJsonLd({ settings }: { settings: ClinicSettings }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sarukdentalcare.in";

  const sameAs = [
    VERIFIED_CLINIC_INFO.googleMapsListingUrl,
    settings.social_links?.facebook?.trim(),
    settings.social_links?.instagram?.trim(),
    settings.social_links?.youtube?.trim(),
  ].filter((url): url is string => Boolean(url));

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Dentist",
        "@id": `${siteUrl}/#dentist`,
        name: settings.clinic_name,
        url: siteUrl,
        telephone: settings.phone,
        hasMap: VERIFIED_CLINIC_INFO.googleMapsListingUrl,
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
        url: siteUrl,
        name: settings.clinic_name,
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

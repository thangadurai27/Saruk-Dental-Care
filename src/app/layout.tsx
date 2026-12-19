import type { Metadata, Viewport } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#008F8F",
};

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sarukdentalcare.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Saruk Dental Care | Dental Clinic in Kinathukadavu, Tamil Nadu",
    template: "%s | Saruk Dental Care",
  },
  description:
    "Saruk Dental Care in Kinathukadavu, Tamil Nadu — rated 4.9/5 on Google (18 reviews). Request dental appointments online, view clinic hours, or connect on WhatsApp.",
  keywords: [
    "Saruk Dental Care",
    "Dental Clinic in Kinathukadavu",
    "Best Dental Clinic in Kinathukadavu",
    "Dentist in Kinathukadavu",
    "Dental Clinic Near Pollachi",
    "Best Dentist Near Pollachi",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Saruk Dental Care",
    title: "Saruk Dental Care | Dental Clinic in Kinathukadavu Near Pollachi",
    description:
      "Looking for a dental clinic in Kinathukadavu near Pollachi? Visit Saruk Dental Care for gentle, transparent dental care. Open 7 days a week.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Saruk Dental Care | Dental Clinic in Kinathukadavu Near Pollachi",
    description:
      "Trusted dental clinic in Kinathukadavu near Pollachi. Request an appointment online or call +91 85080 06117.",
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} ${lora.variable}`}
    >
      <body className="min-h-screen bg-white text-[#123247] antialiased">
        {children}
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}

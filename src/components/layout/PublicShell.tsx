import type * as React from "react";
import type { ClinicSettings } from "@/types/database";
import { LazyClinicChatbot } from "@/components/chatbot/LazyClinicChatbot";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { Navbar } from "@/components/layout/Navbar";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";

export function PublicShell({
  settings,
  showFooter = false,
  children,
}: {
  settings: ClinicSettings;
  showFooter?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh w-full max-w-full flex-col overflow-x-clip bg-white text-[#123247]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#07566A] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar
        clinicName={settings.clinic_name}
        phone={settings.phone}
        weekdayHours={settings.opening_hours.monday}
        sundayHours={settings.opening_hours.sunday}
        socialLinks={settings.social_links}
        logoUrl={settings.logo_url}
      />
      <main id="main-content" className={showFooter ? "w-full flex-1" : "w-full flex-1 pb-20 lg:pb-0"}>
        {children}
      </main>
      {showFooter && <Footer settings={settings} />}
      <MobileBottomBar
        phone={settings.phone}
        whatsappNumber={settings.whatsapp_number}
      />
      <WhatsAppFloat whatsappNumber={settings.whatsapp_number} />
      <LazyClinicChatbot
        clinicName={settings.clinic_name}
        phone={settings.phone}
        whatsappNumber={settings.whatsapp_number}
      />
    </div>
  );
}

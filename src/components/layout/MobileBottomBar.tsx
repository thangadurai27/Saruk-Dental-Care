import Link from "next/link";
import { Calendar, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/DentalIcons";
import { getWhatsAppUrl } from "@/config/clinic";

export function MobileBottomBar({
  phone,
  whatsappNumber,
}: {
  phone: string;
  whatsappNumber?: string;
}) {
  const cleanPhone = phone.replace(/[^\d+]/g, "") || "+918508006117";
  const phoneHref = `tel:${cleanPhone}`;
  const whatsappUrl = getWhatsAppUrl(undefined, whatsappNumber);

  return (
    <nav
      aria-label="Quick Mobile Actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DCEAE8] bg-white/95 px-2.5 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(12,45,72,0.08)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-3 gap-2">
        <a
          href={phoneHref}
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#DCEAE8] bg-[#F3FAF9] px-2 text-[13px] font-semibold text-[#07566A] transition-colors active:bg-[#E8F7F5]"
        >
          <Phone className="h-4 w-4 shrink-0 text-[#008F8F]" aria-hidden="true" />
          <span>Call</span>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#15803D] px-2 text-[13px] font-semibold text-white transition-colors active:bg-[#166534]"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0" />
          <span>WhatsApp</span>
        </a>

        <Link
          href="/appointment"
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#008F8F] px-2 text-[13px] font-semibold text-white transition-colors active:bg-[#07566A]"
        >
          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Book</span>
        </Link>
      </div>
    </nav>
  );
}

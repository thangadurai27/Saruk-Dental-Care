import { WhatsAppIcon } from "@/components/icons/DentalIcons";
import { getWhatsAppUrl } from "@/config/clinic";

export function WhatsAppFloat({ whatsappNumber }: { whatsappNumber?: string }) {
  const href = getWhatsAppUrl(undefined, whatsappNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Saruk Dental Care on WhatsApp"
      className="fixed bottom-4 left-4 z-40 hidden lg:inline-flex h-12 items-center gap-2 rounded-full bg-[#15803D] px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#166534]"
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}

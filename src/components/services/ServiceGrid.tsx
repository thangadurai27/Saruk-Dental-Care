import { ServiceCard } from "@/components/services/ServiceCard";
import type { Service } from "@/types/database";

export function ServiceGrid({
  services,
  emptyMessage = "Dental services will be listed here once published by the clinic.",
}: {
  services: Service[];
  emptyMessage?: string;
}) {
  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-[#DCEAE8] bg-[#EAF7F5]/50 p-8 text-center">
        <p className="text-[15px] text-[#526575]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </div>
  );
}

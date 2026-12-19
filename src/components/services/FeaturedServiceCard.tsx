import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ServiceImage } from "@/components/services/ServiceImage";
import { ServiceStatusBadge } from "@/components/services/ServiceStatusBadge";
import { getServiceStatusMeta } from "@/lib/services";
import type { Service } from "@/types/database";

/**
 * Wide editorial spotlight card for featured services (e.g., General Dental Consultation).
 * Uses the exact same Service record, ServiceImage, and ServiceStatusBadge as ServiceCard.
 */
export function FeaturedServiceCard({
  service,
  priority = false,
}: {
  service: Service;
  priority?: boolean;
}) {
  const statusMeta = getServiceStatusMeta(service.status);
  const isUnavailable = service.status === "unavailable";
  const description = service.short_description || service.overview || service.description;
  const ctaHref = isUnavailable
    ? `/services/${service.slug}`
    : `/appointment?service=${service.slug}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-[#DCEAE8] bg-[#EAF7F5]/65 md:flex-row md:items-stretch">
      <Link
        href={`/services/${service.slug}`}
        className="block w-full shrink-0 border-b border-[#DCEAE8] md:w-72 md:border-b-0 md:border-r lg:w-80"
        aria-label={`View details for ${service.title}`}
      >
        <ServiceImage
          src={service.image_url}
          alt={service.image_alt || `${service.title} dental care illustration`}
          sizes="(max-width: 768px) 100vw, 320px"
          priority={priority}
          containerClassName="h-full"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-5 p-6 lg:flex-row lg:items-center lg:px-8">
        <div className="max-w-xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <ServiceStatusBadge status={service.status} />
            {service.category && (
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F]">
                {service.category}
              </span>
            )}
          </div>
          <h3 className="font-serif text-[22px] font-bold leading-snug text-[#123247] lg:text-[24px]">
            <Link
              href={`/services/${service.slug}`}
              className="hover:text-[#008F8F] transition-colors"
            >
              {service.title}
            </Link>
          </h3>
          <p className="text-[15px] leading-[1.6] text-[#526575]">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href={ctaHref}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] sm:text-[15px]"
          >
            <span>{statusMeta.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {!isUnavailable && (
            <Link
              href={`/services/${service.slug}`}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#DCEAE8] bg-white px-4 text-[14px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F]"
            >
              View Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ServiceImage } from "@/components/services/ServiceImage";
import { ServiceStatusBadge } from "@/components/services/ServiceStatusBadge";
import { getServiceStatusMeta } from "@/lib/services";
import type { Service } from "@/types/database";

export interface ServiceCardProps {
  service: Service;
  priority?: boolean;
}

/**
 * Single reusable service card used across Home, Services, and related sections.
 * Driven exclusively by one centralized Service database record.
 */
export function ServiceCard({ service, priority = false }: ServiceCardProps) {
  const statusMeta = getServiceStatusMeta(service.status);
  const isAvailable = service.status === "available";
  const isUnavailable = service.status === "unavailable";
  const description = service.short_description || service.overview || service.description;
  const ctaHref = isUnavailable
    ? `/services/${service.slug}`
    : `/appointment?service=${service.slug}`;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-[#DCEAE8] bg-white shadow-2xs transition-colors hover:border-[#008F8F]/50">
      <Link
        href={`/services/${service.slug}`}
        className="block border-b border-[#DCEAE8]"
        aria-label={`View details for ${service.title}`}
      >
        <ServiceImage
          src={service.image_url}
          alt={service.image_alt || `${service.title} dental care illustration`}
          priority={priority}
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ServiceStatusBadge status={service.status} />
            {service.category && (
              <span className="text-[12px] font-semibold uppercase tracking-wide text-[#008F8F]">
                {service.category}
              </span>
            )}
          </div>

          <h3 className="mt-3 font-serif text-[19px] font-bold leading-snug text-[#123247]">
            <Link
              href={`/services/${service.slug}`}
              className="hover:text-[#008F8F] transition-colors"
            >
              {service.title}
            </Link>
          </h3>

          <p className="mt-2 text-[15px] leading-[1.6] text-[#526575] line-clamp-3">
            {description}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCEAE8] pt-4">
          <Link
            href={ctaHref}
            className={
              isAvailable
                ? "inline-flex items-center gap-1.5 rounded-lg bg-[#008F8F] px-4 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A]"
                : "inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#008F8F] transition-colors hover:text-[#07566A] hover:underline underline-offset-4"
            }
          >
            <span>{statusMeta.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          {!isUnavailable && (
            <Link
              href={`/services/${service.slug}`}
              className="text-[13px] font-semibold text-[#07566A] hover:underline underline-offset-4"
            >
              View Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

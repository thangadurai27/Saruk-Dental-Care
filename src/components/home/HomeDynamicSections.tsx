import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppointmentForm } from "@/components/appointment/AppointmentForm";
import { FeaturedServiceCard } from "@/components/services/FeaturedServiceCard";
import { ServiceGrid } from "@/components/services/ServiceGrid";
import { Badge } from "@/components/ui/badge";
import {
  getActiveDoctors,
  getPublishedGallery,
  getPublishedServices,
} from "@/lib/data";

export function SectionSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-72 animate-pulse rounded-xl border border-[#DCEAE8] bg-[#F3FAF9]"
        />
      ))}
    </div>
  );
}

export async function HomeServicesStream() {
  const services = await getPublishedServices();

  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-[#DCEAE8] bg-[#EAF7F5]/50 p-8 text-center">
        <p className="text-[15px] text-[#526575]">
          Dental services are being updated by the clinic. Please call or book a consultation to enquire.
        </p>
      </div>
    );
  }

  // Keep featured service (e.g. General Dental Consultation) highlighted at the top,
  // and display the remaining published services uniformly using the shared ServiceGrid.
  const featuredService =
    services.find((s) => s.is_featured) ??
    services.find((s) => s.status === "available") ??
    services[0];
  const remainingServices = services.filter((s) => s.id !== featuredService.id);

  return (
    <div className="space-y-6">
      <FeaturedServiceCard service={featuredService} />
      {remainingServices.length > 0 && (
        <ServiceGrid services={remainingServices} />
      )}
    </div>
  );
}

export async function HomeDoctorsStream({ phone }: { phone: string }) {
  const doctors = await getActiveDoctors();
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  if (doctors.length === 1) {
    const doctor = doctors[0];
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-4">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-[#F3FAF9]">
            <Image
              src={doctor.image_url || "/images/doctor/doctor-profile.webp"}
              alt={doctor.name}
              fill
              sizes="(max-width: 1024px) 100vw, 380px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#DCEAE8] bg-white p-6 lg:col-span-4">
          <div className="space-y-3">
            <span className="text-[13px] font-bold uppercase tracking-wider text-[#008F8F]">
              Clinic Doctor
            </span>
            <h3 className="font-serif text-[22px] font-bold leading-[1.25] text-[#123247]">
              {doctor.name}
            </h3>
            {doctor.qualification && (
              <p className="text-[14px] font-semibold text-[#008F8F]">
                {doctor.qualification}
              </p>
            )}
            <div className="space-y-1.5 text-[15px] leading-[1.6] text-[#526575]">
              {doctor.specialization && (
                <p>
                  <strong className="text-[#123247]">Specialization:</strong>{" "}
                  {doctor.specialization}
                </p>
              )}
              {doctor.experience && (
                <p>
                  <strong className="text-[#123247]">Experience:</strong>{" "}
                  {doctor.experience}
                </p>
              )}
              {doctor.description && <p className="pt-1">{doctor.description}</p>}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-[#DCEAE8] pt-4">
            <Link
              href="/doctors"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A]"
            >
              <span>Know More</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={phoneHref}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#DCEAE8] bg-white px-4 text-[14px] font-semibold text-[#123247] hover:bg-[#F3FAF9]"
            >
              <Phone className="h-4 w-4 text-[#008F8F]" aria-hidden="true" />
              <span>{phone}</span>
            </a>
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-4 rounded-xl border border-[#DCEAE8] bg-[#F3FAF9] p-6 lg:col-span-4">
          <h3 className="text-[18px] font-semibold text-[#123247]">
            Our Care Standards
          </h3>
          <ul className="space-y-3.5 text-[15px] text-[#123247]">
            {[
              { icon: CheckCircle2, label: "Patient-focused approach" },
              { icon: ShieldCheck, label: "Strict hygiene & sterilization" },
              { icon: Sparkles, label: "Transparent consultation guidance" },
              { icon: Clock, label: "Open 7 days a week" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#DCEAE8] text-[#008F8F]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-medium">{item.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  }

  if (doctors.length > 1) {
    const gridCols =
      doctors.length === 2
        ? "grid-cols-1 sm:grid-cols-2 max-w-4xl"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
    return (
      <div className={`grid gap-6 ${gridCols}`}>
        {doctors.map((doctor) => (
          <article
            key={doctor.id}
            className="flex h-full flex-col overflow-hidden rounded-xl border border-[#DCEAE8] bg-white"
          >
            <div className="relative aspect-[4/5] w-full bg-[#F3FAF9]">
              <Image
                src={doctor.image_url || "/images/doctor/doctor-profile.webp"}
                alt={doctor.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 space-y-3">
              <div className="space-y-1.5">
                <h3 className="text-[18px] font-semibold text-[#123247]">{doctor.name}</h3>
                {doctor.qualification && (
                  <p className="text-[14px] font-semibold text-[#008F8F]">
                    {doctor.qualification}
                  </p>
                )}
              </div>
              <div className="space-y-1.5 text-[15px] leading-[1.6] text-[#526575]">
                {doctor.specialization && (
                  <p>
                    <strong className="text-[#123247]">Specialization:</strong>{" "}
                    {doctor.specialization}
                  </p>
                )}
                {doctor.experience && (
                  <p>
                    <strong className="text-[#123247]">Experience:</strong>{" "}
                    {doctor.experience}
                  </p>
                )}
                {doctor.description && <p>{doctor.description}</p>}
              </div>
            </div>
          </article>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
      {/* Left: Neutral Placeholder Portrait (4:5) */}
      <div className="lg:col-span-4">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-[#F3FAF9]">
          <Image
            src="/images/doctor/doctor-profile.webp"
            alt="Neutral dentist profile placeholder illustration"
            fill
            sizes="(max-width: 1024px) 100vw, 380px"
            className="object-cover object-top"
          />
        </div>
      </div>

      {/* Center: Pending Confirmation Information */}
      <div className="flex flex-col justify-between rounded-xl border border-[#DCEAE8] bg-white p-6 lg:col-span-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-bold uppercase tracking-wider text-[#008F8F]">
              Clinic Team
            </span>
            <Badge variant="warning">Pending Confirmation</Badge>
          </div>
          <h3 className="text-[18px] font-semibold leading-[1.35] text-[#123247]">
            Doctor Profiles Published Upon Clinic Approval
          </h3>
          <p className="text-[15px] leading-[1.65] text-[#526575]">
            Saruk Dental Care publishes verified doctor names, qualifications, and experience directly from the clinic admin dashboard once confirmed.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-[#DCEAE8] pt-4">
          <Link
            href="/doctors"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A]"
          >
            <span>Know More</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a
            href={phoneHref}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#DCEAE8] bg-white px-4 text-[14px] font-semibold text-[#123247] hover:bg-[#F3FAF9]"
          >
            <Phone className="h-4 w-4 text-[#008F8F]" aria-hidden="true" />
            <span>{phone}</span>
          </a>
        </div>
      </div>

      {/* Right: Clinic Care Highlights */}
      <div className="flex flex-col justify-center space-y-4 rounded-xl border border-[#DCEAE8] bg-[#F3FAF9] p-6 lg:col-span-4">
        <h3 className="text-[18px] font-semibold text-[#123247]">
          Our Care Standards
        </h3>
        <ul className="space-y-3.5 text-[15px] text-[#123247]">
          {[
            { icon: CheckCircle2, label: "Patient-focused approach" },
            { icon: ShieldCheck, label: "Strict hygiene & sterilization" },
            { icon: Sparkles, label: "Transparent consultation guidance" },
            { icon: Clock, label: "Open 7 days a week" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#DCEAE8] text-[#008F8F]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-medium">{item.label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

const ILLUSTRATIVE_GALLERY_PREVIEWS = [
  {
    src: "/images/gallery/dental-clinic-interior.webp",
    title: "Clinic Reception",
    alt: "Illustrative modern dental clinic reception area",
    category: "Interior",
  },
  {
    src: "/images/gallery/dental-treatment-room.webp",
    title: "Dental Treatment Room",
    alt: "Illustrative modern dental treatment room",
    category: "Clinic",
  },
  {
    src: "/images/gallery/dental-equipment.webp",
    title: "Sterilization and Hygiene",
    alt: "Illustrative sterilized dental instruments and tray",
    category: "Equipment",
  },
];

export async function HomeGalleryStream() {
  const gallery = await getPublishedGallery();

  if (gallery.length === 1) {
    const item = gallery[0];
    return (
      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-[#DCEAE8] bg-white lg:grid-cols-12">
        <Link
          href="/gallery"
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3FAF9] lg:col-span-7"
        >
          <Image
            src={item.image_url}
            alt={item.caption || "Saruk Dental Care clinic photograph"}
            fill
            sizes="(max-width: 1024px) 100vw, 680px"
            className="object-cover"
          />
        </Link>
        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Verified Clinic Photo</Badge>
              <Badge variant="secondary">{item.category}</Badge>
            </div>
            <h3 className="font-serif text-[24px] font-bold leading-[1.25] text-[#123247]">
              {item.caption || item.category}
            </h3>
            <p className="text-[15px] leading-[1.65] text-[#526575]">
              Clean, well-maintained clinical environment at Saruk Dental Care, Kinathukadavu. Visit the gallery page to inspect photos in full resolution.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 border-t border-[#DCEAE8] pt-5">
            <Link
              href="/gallery"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A]"
            >
              <span>Explore Gallery</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/appointment"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#DCEAE8] bg-white px-4 text-[14px] font-semibold text-[#123247] hover:bg-[#F3FAF9]"
            >
              <span>Book Visit</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (gallery.length > 1) {
    const gridClass =
      gallery.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

    return (
      <div className={`grid gap-6 ${gridClass}`}>
        {gallery.slice(0, 6).map((item) => (
          <Link
            key={item.id}
            href="/gallery"
            className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#DCEAE8] bg-white transition-colors hover:border-[#008F8F]/50"
          >
            <div className="relative aspect-[4/3] w-full bg-[#F3FAF9]">
              <Image
                src={item.image_url}
                alt={item.caption || "Saruk Dental Care clinic photograph"}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 items-center justify-between gap-3 p-5">
              <h3 className="text-[16px] font-semibold text-[#123247] line-clamp-1">
                {item.caption || item.category}
              </h3>
              <Badge>{item.category}</Badge>
            </div>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {ILLUSTRATIVE_GALLERY_PREVIEWS.map((item) => (
        <Link
          key={item.title}
          href="/gallery"
          className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#DCEAE8] bg-white transition-colors hover:border-[#008F8F]/50"
        >
          <div className="relative aspect-[4/3] w-full bg-[#F3FAF9]">
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2 p-5">
            <div>
              <h3 className="text-[16px] font-semibold text-[#123247]">
                {item.title}
              </h3>
              <p className="text-[13px] text-[#526575]">{item.category}</p>
            </div>
            <Badge variant="warning">Illustrative Preview</Badge>
          </div>
        </Link>
      ))}
    </div>
  );
}

export async function HomeAppointmentFormStream({
  clinicName,
  phone,
  whatsappNumber,
}: {
  clinicName: string;
  phone: string;
  whatsappNumber: string;
}) {
  const publishedServices = await getPublishedServices();

  return (
    <AppointmentForm
      clinicName={clinicName}
      phone={phone}
      whatsappNumber={whatsappNumber}
      publishedServices={publishedServices.map(({ id, title, slug, status }) => ({
        id,
        title,
        slug,
        status,
      }))}
      compact
    />
  );
}

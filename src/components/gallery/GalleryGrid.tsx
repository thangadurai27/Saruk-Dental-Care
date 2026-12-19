"use client";

import * as React from "react";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Camera,
  ChevronLeft,
  ChevronRight,
  Info,
  LayoutGrid,
  Sparkles,
  Wrench,
} from "lucide-react";
import { ToothConsultationIcon } from "@/components/icons/DentalIcons";
import { Badge } from "@/components/ui/badge";
import { ModalDialog } from "@/components/ui/dialog";
import type { GalleryCategory, GalleryItem } from "@/types/database";

const CATEGORY_ORDER: GalleryCategory[] = [
  "Clinic",
  "Equipment",
  "Interior",
  "Treatments",
];

const ILLUSTRATIVE_GALLERY: {
  id: string;
  image_url: string;
  caption: string;
  category: GalleryCategory;
}[] = [
  {
    id: "illustrative-interior",
    image_url: "/images/gallery/dental-clinic-interior.webp",
    caption: "Clinic Reception",
    category: "Interior",
  },
  {
    id: "illustrative-room",
    image_url: "/images/gallery/dental-treatment-room.webp",
    caption: "Dental Treatment Room",
    category: "Clinic",
  },
  {
    id: "illustrative-equipment",
    image_url: "/images/gallery/dental-equipment.webp",
    caption: "Sterilization and Hygiene",
    category: "Equipment",
  },
];

function getCategoryIcon(category: "All" | GalleryCategory) {
  switch (category) {
    case "All":
      return LayoutGrid;
    case "Clinic":
      return ToothConsultationIcon;
    case "Equipment":
      return Wrench;
    case "Interior":
      return Building2;
    case "Treatments":
      return Sparkles;
  }
}

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [selectedCategory, setSelectedCategory] = React.useState<
    "All" | GalleryCategory
  >("All");
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  const isUsingIllustrative = items.length === 0;
  const sourceItems = React.useMemo(
    () =>
      isUsingIllustrative
        ? ILLUSTRATIVE_GALLERY.map((item) => ({ ...item, isIllustrative: true }))
        : items.map((item) => ({ ...item, isIllustrative: false })),
    [isUsingIllustrative, items]
  );

  // Only surface categories that actually have published items in the database
  const availableCategories = React.useMemo(() => {
    const present = new Set(sourceItems.map((item) => item.category));
    return ["All" as const, ...CATEGORY_ORDER.filter((cat) => present.has(cat))];
  }, [sourceItems]);

  const effectiveCategory = availableCategories.includes(selectedCategory)
    ? selectedCategory
    : "All";

  const filtered = React.useMemo(
    () =>
      effectiveCategory === "All"
        ? sourceItems
        : sourceItems.filter((item) => item.category === effectiveCategory),
    [effectiveCategory, sourceItems]
  );

  const activeItem = activeIndex !== null ? (filtered[activeIndex] ?? null) : null;

  const showPrev = React.useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + filtered.length) % filtered.length
    );
  }, [filtered.length]);

  const showNext = React.useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % filtered.length
    );
  }, [filtered.length]);

  React.useEffect(() => {
    if (activeIndex === null || filtered.length <= 1) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        showPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showNext();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, filtered.length, showPrev, showNext]);

  function handleSelectCategory(cat: "All" | GalleryCategory) {
    setSelectedCategory(cat);
    setActiveIndex(null);
  }

  return (
    <div className="space-y-8">
      {isUsingIllustrative && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[14px] text-amber-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="leading-[1.6]">
            <strong>Illustrative Gallery Previews:</strong> The images below are generated
            illustrative dental scenes until authorized clinic photographs of Saruk Dental
            Care are uploaded via the Admin Gallery manager.
          </p>
        </div>
      )}

      {/* SECTION 2 – GALLERY FILTERS */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h2 className="font-serif text-[28px] font-bold leading-[1.2] tracking-tight text-[#123247] lg:text-[32px]">
            Explore Our Clinic
          </h2>
          <p className="text-[15px] leading-[1.6] text-[#526575] sm:text-base">
            Take a closer look at the environment and equipment featured in our clinic.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter gallery by category"
          className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-end sm:overflow-visible sm:pb-0"
        >
          {availableCategories.map((category) => {
            const active = effectiveCategory === category;
            const Icon = getCategoryIcon(category);
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectCategory(category)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#008F8F] text-white shadow-2xs"
                    : "border border-[#DCEAE8] bg-white text-[#123247] hover:border-[#008F8F]/60 hover:bg-[#EAF7F5]/60"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? "text-white" : "text-[#008F8F]"}`}
                  aria-hidden="true"
                />
                <span>{category === "Treatments" ? "Treatment" : category}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3 – GALLERY GRID */}
      {filtered.length === 0 ? (
        <p className="rounded-xl border border-[#DCEAE8] bg-[#EAF7F5]/50 p-8 text-center text-[15px] text-[#526575]">
          No photographs available under the {effectiveCategory} category yet.
        </p>
      ) : filtered.length === 1 ? (
        <figure className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#DCEAE8] bg-white shadow-2xs lg:grid-cols-12">
          <button
            type="button"
            onClick={() => setActiveIndex(0)}
            className="group relative block aspect-[4/3] w-full overflow-hidden bg-[#EAF7F5] text-left cursor-pointer lg:col-span-7"
            aria-label={`View photo: ${filtered[0].caption || filtered[0].category}`}
          >
            <Image
              src={filtered[0].image_url}
              alt={filtered[0].caption || `Saruk Dental Care ${filtered[0].category} image`}
              fill
              sizes="(max-width: 1024px) 100vw, 680px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>

          <figcaption className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={filtered[0].isIllustrative ? "warning" : "success"}>
                  {filtered[0].isIllustrative ? "Illustrative Preview" : "Clinic Photo"}
                </Badge>
                <Badge variant="secondary">{filtered[0].category}</Badge>
              </div>
              <h3 className="font-serif text-[22px] font-bold leading-snug text-[#123247]">
                {filtered[0].caption || filtered[0].category}
              </h3>
              <p className="text-[15px] leading-[1.6] text-[#526575]">
                Verified photograph from Saruk Dental Care in Kinathukadavu, Tamil Nadu.
                Click View Photo to open the full-resolution gallery view.
              </p>
            </div>

            <div className="border-t border-[#DCEAE8] pt-4">
              <button
                type="button"
                onClick={() => setActiveIndex(0)}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#008F8F] bg-white px-5 text-[14px] font-semibold text-[#07566A] transition-colors hover:bg-[#008F8F] hover:text-white cursor-pointer"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>View Photo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </figcaption>
        </figure>
      ) : (
        <div
          className={`grid grid-cols-1 gap-6 ${
            filtered.length === 2
              ? "sm:grid-cols-2"
              : "sm:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {filtered.map((item, idx) => {
            const CatIcon = getCategoryIcon(item.category);
            const titleText = item.caption?.trim() || item.category;
            return (
              <figure
                key={item.id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCEAE8] bg-white shadow-2xs transition-colors hover:border-[#008F8F]/50"
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-[#EAF7F5] text-left cursor-pointer"
                  aria-label={`View photo: ${titleText}`}
                >
                  <Image
                    src={item.image_url}
                    alt={titleText}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>

                <figcaption className="flex flex-1 items-center justify-between gap-3 border-t border-[#DCEAE8] px-4 py-4 sm:px-5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF7F5] text-[#008F8F]">
                      <CatIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-[17px] font-bold leading-snug text-[#123247]">
                        {titleText}
                      </p>
                      <p className="text-[12px] font-medium text-[#526575]">
                        {item.category}
                        {item.isIllustrative ? " · Illustrative" : ""}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DCEAE8] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F] hover:bg-[#008F8F] hover:text-white cursor-pointer"
                  >
                    <span>View Photo</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal with Previous / Next Navigation */}
      <ModalDialog
        open={Boolean(activeItem)}
        onClose={() => setActiveIndex(null)}
        title={activeItem?.caption?.trim() || activeItem?.category || "Clinic Gallery"}
        className="w-[min(94vw,56rem)]"
      >
        {activeItem && activeIndex !== null && (
          <div className="space-y-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-[#F3FAF9]">
              <Image
                src={activeItem.image_url}
                alt={activeItem.caption?.trim() || `Saruk Dental Care ${activeItem.category}`}
                fill
                sizes="(max-width: 1024px) 92vw, 840px"
                className="object-contain"
              />

              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCEAE8] bg-white/95 text-[#123247] shadow-sm transition-colors hover:border-[#008F8F] hover:bg-[#008F8F] hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCEAE8] bg-white/95 text-[#123247] shadow-sm transition-colors hover:border-[#008F8F] hover:bg-[#008F8F] hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[16px] font-semibold text-[#123247]">
                  {activeItem.caption?.trim() || activeItem.category}
                </p>
                {activeItem.isIllustrative && (
                  <Badge variant="warning">Illustrative Preview</Badge>
                )}
                <Badge>{activeItem.category}</Badge>
              </div>

              {filtered.length > 1 && (
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-[#526575]">
                    Photo {activeIndex + 1} of {filtered.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={showPrev}
                      aria-label="Previous image"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCEAE8] bg-white text-[#123247] hover:bg-[#EAF7F5] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label="Next image"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCEAE8] bg-white text-[#123247] hover:bg-[#EAF7F5] cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}

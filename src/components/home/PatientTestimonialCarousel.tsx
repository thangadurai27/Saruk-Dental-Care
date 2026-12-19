"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PublicPatientReview } from "@/types/database";

function formatReviewDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(isoDate));
  } catch {
    return "";
  }
}

function ReviewStars({ rating }: { rating: number }) {
  const clamped = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`${clamped} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={
            value <= clamped
              ? "h-4 w-4 fill-amber-400 text-amber-400"
              : "h-4 w-4 fill-[#DCEAE8] text-[#DCEAE8]"
          }
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function TestimonialCard({
  review,
  isCenter,
}: {
  review: PublicPatientReview;
  isCenter: boolean;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const formattedDate = formatReviewDate(review.created_at);
  const isDemo = Boolean(review.is_demo);
  const initial = review.display_name.trim().charAt(0).toUpperCase() || "P";
  const hasVerifiedRating =
    typeof review.rating === "number" &&
    Number.isFinite(review.rating) &&
    review.rating >= 1 &&
    review.rating <= 5;
  const isLong = review.review_text.trim().length > 220;

  return (
    <article
      className={cn(
        "flex h-full flex-col justify-between rounded-2xl border bg-white p-6 transition-all duration-300 motion-reduce:transition-none",
        isCenter
          ? "border-[#008F8F]/45 shadow-md lg:scale-[1.02] lg:z-10"
          : "border-[#DCEAE8] shadow-xs lg:opacity-90 hover:opacity-100"
      )}
    >
      <div className="space-y-4">
        {/* Top Header: Avatar + Name + Source + Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DCEAE8] bg-[#E8F7F5] text-[14px] font-bold text-[#07566A]"
              aria-hidden="true"
            >
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-[#123247]">
                {review.display_name}
              </p>
              <p className="text-[12px] text-[#64748B]">
                {isDemo ? "Sample Review" : "Patient Review"}
              </p>
            </div>
          </div>

          {isDemo ? (
            <span className="inline-flex shrink-0 items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              Sample Review
            </span>
          ) : (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F3FAF9] text-[#008F8F]">
              <Quote className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </div>

        {/* Verified Star Rating */}
        {hasVerifiedRating && (
          <div className="flex items-center gap-2">
            <ReviewStars rating={review.rating} />
            <span className="text-[12px] font-semibold text-[#526575]">
              {review.rating}.0
            </span>
          </div>
        )}

        {/* Quote Section */}
        <div className="space-y-2">
          <p
            className={cn(
              "text-[15px] leading-[1.68] text-[#123247] whitespace-pre-line",
              !expanded && isLong && "line-clamp-5"
            )}
          >
            &ldquo;{review.review_text}&rdquo;
          </p>
          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="text-[13px] font-semibold text-[#008F8F] transition-colors hover:text-[#07566A] cursor-pointer"
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>
      </div>

      {/* Footer: Date + Source */}
      <footer className="mt-6 flex items-center justify-between gap-3 border-t border-[#DCEAE8] pt-4">
        <span className="text-[12px] font-medium text-[#64748B]">
          {isDemo ? "Demonstration only" : "Saruk Dental Care"}
        </span>
        {formattedDate && (
          <time
            dateTime={review.created_at}
            className="shrink-0 rounded-md bg-[#F3FAF9] px-2.5 py-1 text-[12px] font-medium text-[#526575]"
          >
            {formattedDate}
          </time>
        )}
      </footer>
    </article>
  );
}

export function PatientTestimonialCarousel({
  reviews,
}: {
  reviews: PublicPatientReview[];
}) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const touchStartX = React.useRef<number | null>(null);
  const total = reviews.length;

  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;

  function goPrev() {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  function goNext() {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  }

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX !== "number") return;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) < 40) return;
    if (diff > 0) goNext();
    else goPrev();
  }

  if (total === 0) return null;

  // Build visible window:
  // - On desktop (lg): 3 cards (left, center [active], right)
  // - On tablet (md): 2 cards (center + next)
  // - On mobile (<md): 1 card (active)
  const leftIdx = (safeIndex - 1 + total) % total;
  const centerIdx = safeIndex;
  const rightIdx = (safeIndex + 1) % total;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Patient testimonials"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="space-y-6 overflow-hidden focus:outline-none"
    >
      {/* Desktop 3-card view */}
      {total >= 3 ? (
        <div className="hidden lg:grid lg:grid-cols-3 lg:items-stretch lg:gap-6 lg:py-2">
          <TestimonialCard key={`left-${reviews[leftIdx].id}`} review={reviews[leftIdx]} isCenter={false} />
          <TestimonialCard key={`center-${reviews[centerIdx].id}`} review={reviews[centerIdx]} isCenter={true} />
          <TestimonialCard key={`right-${reviews[rightIdx].id}`} review={reviews[rightIdx]} isCenter={false} />
        </div>
      ) : (
        <div className="hidden lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-6">
          {reviews.map((review, idx) => (
            <TestimonialCard
              key={review.id}
              review={review}
              isCenter={idx === safeIndex}
            />
          ))}
        </div>
      )}

      {/* Tablet 2-card view */}
      {total >= 2 ? (
        <div className="hidden md:grid md:grid-cols-2 md:items-stretch md:gap-5 lg:hidden">
          <TestimonialCard key={`tab-1-${reviews[centerIdx].id}`} review={reviews[centerIdx]} isCenter={true} />
          <TestimonialCard key={`tab-2-${reviews[rightIdx].id}`} review={reviews[rightIdx]} isCenter={false} />
        </div>
      ) : (
        <div className="hidden md:block lg:hidden">
          <TestimonialCard review={reviews[centerIdx]} isCenter={true} />
        </div>
      )}

      {/* Mobile 1-card view */}
      <div className="md:hidden">
        <TestimonialCard key={`mob-${reviews[centerIdx].id}`} review={reviews[centerIdx]} isCenter={true} />
      </div>

      {/* Controls: Prev / Dots / Next */}
      {total > 1 && (
        <div className="flex items-center justify-center gap-4 pt-1">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous testimonial"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCEAE8] bg-white text-[#07566A] shadow-2xs transition-colors hover:border-[#008F8F] hover:bg-[#E8F7F5] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Choose testimonial">
            {reviews.map((review, idx) => {
              const selected = idx === safeIndex;
              return (
                <button
                  key={review.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`View testimonial ${idx + 1} of ${total}`}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "h-2.5 rounded-full transition-all cursor-pointer",
                    selected
                      ? "w-7 bg-[#008F8F]"
                      : "w-2.5 bg-[#CBE2DF] hover:bg-[#008F8F]/50"
                  )}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next testimonial"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCEAE8] bg-white text-[#07566A] shadow-2xs transition-colors hover:border-[#008F8F] hover:bg-[#E8F7F5] cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

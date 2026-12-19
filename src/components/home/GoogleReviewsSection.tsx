import { ExternalLink, PenLine, Star } from "lucide-react";
import { Container, Section } from "@/components/layout/PageContainer";
import { VERIFIED_CLINIC_INFO } from "@/config/clinic";
import type { GoogleReviewsResult } from "@/lib/google-reviews";
import type { ClinicSettings } from "@/types/database";

function GoogleGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M21.8 12.23c0-.68-.06-1.36-.18-2.02H12v3.83h5.5a4.7 4.7 0 0 1-2.04 3.09v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.46Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.91.61-2.08.97-3.46.97-2.66 0-4.92-1.8-5.73-4.21H2.86v2.64A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.27 13.73a6 6 0 0 1 0-3.46V7.63H2.86a10 10 0 0 0 0 8.74l3.41-2.64Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6.06c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 2.99 14.75 2 12 2a10 10 0 0 0-9.14 5.63l3.41 2.64c.81-2.41 3.07-4.21 5.73-4.21Z"
        fill="#EA4335"
      />
    </svg>
  );
}

function StarRow({ rating, size = "md" }: { rating: number; size?: "sm" | "md" }) {
  const clamped = Math.max(0, Math.min(5, rating));
  const iconClass = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`${clamped.toFixed(1)} out of 5 stars on Google`}
    >
      {[1, 2, 3, 4, 5].map((index) => {
        const fillPercent = Math.max(0, Math.min(100, (clamped - (index - 1)) * 100));
        return (
          <span key={index} className={`relative inline-flex ${iconClass}`}>
            <Star
              className={`${iconClass} text-[#DCEAE8] fill-[#DCEAE8]`}
              aria-hidden="true"
            />
            {fillPercent > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Star
                  className={`${iconClass} text-amber-400 fill-amber-400`}
                  aria-hidden="true"
                />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function formatGoogleDate(publishTime: string | null, relativeTime: string | null): string {
  if (relativeTime) return relativeTime;
  if (!publishTime) return "";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(publishTime));
  } catch {
    return "";
  }
}

export function GoogleReviewsSection({
  settings,
  googleData,
  variant = "white",
}: {
  settings: ClinicSettings;
  googleData?: GoogleReviewsResult;
  variant?: "white" | "tint";
}) {
  const readReviewsUrl =
    googleData?.googleMapsUrl || VERIFIED_CLINIC_INFO.googleMapsListingUrl;
  const writeReviewUrl =
    settings.google_review_url?.trim() || VERIFIED_CLINIC_INFO.googleWriteReviewUrl;

  const liveRating = googleData?.rating;
  const liveCount = googleData?.reviewCount;

  const rating =
    typeof liveRating === "number" && Number.isFinite(liveRating)
      ? liveRating
      : Number(settings.google_rating);
  const reviewCount =
    typeof liveCount === "number" && Number.isFinite(liveCount)
      ? liveCount
      : Number(settings.google_review_count);

  const hasVerifiedRating =
    Number.isFinite(rating) &&
    rating > 0 &&
    rating <= 5 &&
    Number.isFinite(reviewCount) &&
    reviewCount > 0;

  const liveReviews =
    googleData?.source === "places_api" ? googleData.reviews.slice(0, 5) : [];

  return (
    <Section id="google-reviews" variant={variant}>
      <Container>
        <div className="space-y-6 rounded-2xl border border-[#DCEAE8] bg-white p-6 shadow-xs sm:p-8 lg:p-10">
          {/* Header Row: Google Logo + Heading + Rating Summary + Links */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-5 lg:col-span-8">
              <div className="space-y-2.5">
                <p className="inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[#008F8F]">
                  <GoogleGlyph className="h-4 w-4 shrink-0" />
                  <span>Google Maps Reviews</span>
                </p>
                <h2 className="font-serif text-[clamp(1.65rem,2.5vw,2.15rem)] font-bold leading-[1.2] text-[#123247]">
                  Real Experiences from Our Patients
                </h2>
                <p className="max-w-2xl text-[15px] font-medium leading-[1.65] text-[#123247]/85">
                  See what our patients say about {settings.clinic_name}.
                </p>
                <p className="max-w-2xl text-[14px] leading-[1.65] text-[#526575]">
                  {liveReviews.length > 0
                    ? `Showing up to 5 Google reviews fetched through the authorized Google Places API for ${settings.clinic_name}. Review text is displayed unaltered with Google attribution.`
                    : `All Google reviews are hosted directly on Google Maps so you always see authentic, complete, and up-to-date patient feedback for ${settings.clinic_name}.`}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={readReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#07566A]"
                >
                  <span>Read More on Google</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={writeReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#07566A]/25 bg-white px-6 text-[15px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F] hover:bg-[#F3FAF9]"
                >
                  <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Write a Google Review</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                </a>
              </div>
            </div>

            {hasVerifiedRating && (
              <div className="lg:col-span-4">
                <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-[#DCEAE8] bg-[#F3FAF9] px-6 py-7 text-center">
                  <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#123247]">
                    <GoogleGlyph className="h-4 w-4 shrink-0" />
                    <span>Google Rating</span>
                  </div>

                  <div className="flex items-baseline justify-center gap-1.5">
                    <span className="font-serif text-[42px] font-bold leading-none text-[#123247]">
                      {rating.toFixed(1)}
                    </span>
                    <span className="text-[16px] font-semibold text-[#526575]">/ 5</span>
                  </div>

                  <StarRow rating={rating} />

                  <p className="text-[14px] font-medium text-[#526575]">
                    Based on{" "}
                    <strong className="font-semibold text-[#123247]">
                      {reviewCount} Google {reviewCount === 1 ? "review" : "reviews"}
                    </strong>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Live Google Places API Reviews Grid (only when fetched from official API) */}
          {liveReviews.length > 0 && (
            <div className="border-t border-[#DCEAE8] pt-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {liveReviews.map((review) => {
                  const dateLabel = formatGoogleDate(
                    review.publishTime,
                    review.relativeTime
                  );
                  return (
                    <article
                      key={review.id}
                      className="flex h-full flex-col justify-between rounded-xl border border-[#DCEAE8] bg-[#F7FAFA] p-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <StarRow rating={review.rating} size="sm" />
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#526575]">
                            <GoogleGlyph className="h-3.5 w-3.5 shrink-0" />
                            <span>Google Review</span>
                          </span>
                        </div>
                        {review.text ? (
                          <p className="text-[14px] leading-[1.65] text-[#123247] whitespace-pre-line">
                            {review.text}
                          </p>
                        ) : (
                          <p className="text-[13px] italic text-[#64748B]">
                            Rating submitted without written comment.
                          </p>
                        )}
                      </div>

                      <footer className="mt-5 flex items-center justify-between gap-3 border-t border-[#DCEAE8] pt-3.5">
                        {review.authorUri ? (
                          <a
                            href={review.authorUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="truncate text-[13px] font-semibold text-[#07566A] hover:underline"
                          >
                            {review.authorName}
                          </a>
                        ) : (
                          <p className="truncate text-[13px] font-semibold text-[#123247]">
                            {review.authorName}
                          </p>
                        )}
                        {dateLabel && (
                          <span className="shrink-0 text-[12px] text-[#64748B]">
                            {dateLabel}
                          </span>
                        )}
                      </footer>
                    </article>
                  );
                })}
              </div>

              <p className="mt-4 text-right text-[12px] text-[#64748B]">
                Reviews sourced from Google Maps
              </p>
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}

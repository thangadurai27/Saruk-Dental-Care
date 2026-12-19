import { ExternalLink, MessageSquareQuote } from "lucide-react";
import { PatientTestimonialCarousel } from "@/components/home/PatientTestimonialCarousel";
import { WriteReviewButton } from "@/components/home/ReviewSubmissionModal";
import { Container, Section, SectionHeader } from "@/components/layout/PageContainer";
import { VERIFIED_CLINIC_INFO } from "@/config/clinic";
import type { PublicPatientReview } from "@/types/database";

export function FeaturedReviewsSection({
  reviews,
}: {
  reviews: PublicPatientReview[];
}) {
  const googleListingUrl = VERIFIED_CLINIC_INFO.googleMapsListingUrl;
  const visibleReviews = reviews.slice(0, 5);
  const isDemoShowcase =
    visibleReviews.length > 0 &&
    visibleReviews.every((review) => Boolean(review.is_demo));

  return (
    <Section id="patient-reviews" variant="tint">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            eyebrow={
              isDemoShowcase
                ? "Sample Reviews – Demonstration Only"
                : "Featured Patient Reviews"
            }
            title="Real Smiles, Real Experiences"
            description={
              isDemoShowcase
                ? "Sample reviews displayed for website layout demonstration only. These entries are fictional examples and not real patient testimonials."
                : "Discover what our patients say about their experience at Saruk Dental Care."
            }
          />

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center lg:mb-10">
            <WriteReviewButton label="Write a Review" />
            <a
              href={googleListingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#07566A]/25 bg-white px-5 text-[15px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F] hover:bg-[#E8F7F5]"
            >
              <span>Read All Google Reviews</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {visibleReviews.length > 0 ? (
          <PatientTestimonialCarousel reviews={visibleReviews} />
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#008F8F]/35 bg-white px-6 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F7F5] text-[#008F8F]">
              <MessageSquareQuote className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[17px] font-semibold text-[#123247]">
              Be the first to share your experience on our website
            </h3>
            <p className="mt-1.5 max-w-lg text-[14px] leading-relaxed text-[#526575]">
              We only display genuine, admin-approved feedback submitted with patient
              consent. Meanwhile, you can read existing patient reviews on Google Maps.
            </p>
          </div>
        )}
      </Container>
    </Section>
  );
}

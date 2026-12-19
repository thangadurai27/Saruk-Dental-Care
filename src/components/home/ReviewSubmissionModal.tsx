"use client";

import * as React from "react";
import { CheckCircle2, Loader2, MessageSquarePlus, Star } from "lucide-react";
import { ModalDialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { patientReviewSubmissionSchema } from "@/lib/validations/schemas";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

interface FieldErrors {
  display_name?: string;
  rating?: string;
  review_text?: string;
  consent_to_publish?: string;
}

export function WriteReviewButton({
  className,
  label = "Write a Review",
}: {
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#07566A] cursor-pointer",
          className
        )}
      >
        <MessageSquarePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {open && (
        <ReviewSubmissionModal open={open} onClose={() => setOpen(false)} />
      )}
    </>
  );
}

function ReviewSubmissionModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [displayName, setDisplayName] = React.useState("");
  const [rating, setRating] = React.useState<number>(0);
  const [hoverRating, setHoverRating] = React.useState<number>(0);
  const [reviewText, setReviewText] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const [website, setWebsite] = React.useState(""); // honeypot

  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedMessage, setSubmittedMessage] = React.useState<string | null>(null);

  const submittingRef = React.useRef(false);
  const activeRating = hoverRating || rating;

  function resetAndClose() {
    if (submitting) return;
    setDisplayName("");
    setRating(0);
    setHoverRating(0);
    setReviewText("");
    setConsent(false);
    setWebsite("");
    setFieldErrors({});
    setServerError(null);
    setSubmittedMessage(null);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submittingRef.current) return;

    setServerError(null);
    setFieldErrors({});

    const parsed = patientReviewSubmissionSchema.safeParse({
      display_name: displayName,
      rating,
      review_text: reviewText,
      consent_to_publish: consent,
      website,
    });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        display_name: flat.display_name?.[0],
        rating: flat.rating?.[0],
        review_text: flat.review_text?.[0],
        consent_to_publish: flat.consent_to_publish?.[0],
      });
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      } | null;

      if (!res.ok) {
        if (data?.fieldErrors) {
          setFieldErrors({
            display_name: data.fieldErrors.display_name?.[0],
            rating: data.fieldErrors.rating?.[0],
            review_text: data.fieldErrors.review_text?.[0],
            consent_to_publish: data.fieldErrors.consent_to_publish?.[0],
          });
        }
        setServerError(
          data?.error || "Unable to submit your review right now. Please try again."
        );
        return;
      }

      setSubmittedMessage(
        data?.message ||
          "Thank you for sharing your feedback! Your review has been received and will be reviewed by our team before any public display."
      );
    } catch {
      setServerError(
        "Network error while submitting your review. Please check your connection and try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={resetAndClose}
      title="Share Your Experience"
      className="w-[min(94vw,34rem)]"
    >
      {submittedMessage ? (
        <div className="space-y-5 py-2 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F7F5] text-[#008F8F]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </span>
          <div className="space-y-2">
            <h3 className="font-serif text-[22px] font-bold text-[#123247]">
              Thank You for Your Feedback
            </h3>
            <p className="text-[14px] leading-relaxed text-[#526575]">
              {submittedMessage}
            </p>
          </div>
          <p className="rounded-lg border border-[#DCEAE8] bg-[#F3FAF9] px-4 py-2.5 text-[12px] text-[#526575]">
            All submitted ratings (1–5 stars) are saved privately for clinic review.
            Selected approved reviews may be featured on this website.
          </p>
          <button
            type="button"
            onClick={resetAndClose}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#008F8F] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] cursor-pointer"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
          <p className="text-[13px] leading-relaxed text-[#526575]">
            Tell us about your visit to Saruk Dental Care. No account is required, and
            please avoid sharing sensitive medical details.
          </p>

          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700"
            >
              {serverError}
            </div>
          )}

          {/* Honeypot field — hidden from humans */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="review-website">Website</label>
            <input
              id="review-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {/* 1. Display Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="review-display-name"
              className="block text-[13px] font-semibold text-[#123247]"
            >
              Patient Display Name <span className="text-red-600">*</span>
            </label>
            <input
              id="review-display-name"
              type="text"
              maxLength={80}
              required
              autoComplete="name"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (fieldErrors.display_name) {
                  setFieldErrors((prev) => ({ ...prev, display_name: undefined }));
                }
              }}
              placeholder="e.g., Priya K."
              aria-invalid={Boolean(fieldErrors.display_name)}
              aria-describedby={fieldErrors.display_name ? "err-display-name" : undefined}
              className="flex h-11 w-full rounded-lg border border-[#DCEAE8] bg-white px-3.5 text-[14px] text-[#123247] placeholder:text-[#94A3B8] transition-colors focus:border-[#008F8F] focus:outline-none aria-[invalid=true]:border-red-500"
            />
            {fieldErrors.display_name && (
              <p id="err-display-name" role="alert" className="text-[12px] text-red-600">
                {fieldErrors.display_name}
              </p>
            )}
          </div>

          {/* 2. Star Rating (1–5) */}
          <fieldset className="space-y-1.5">
            <legend className="text-[13px] font-semibold text-[#123247]">
              Star Rating <span className="text-red-600">*</span>
            </legend>
            <div
              className="flex flex-wrap items-center gap-2"
              role="radiogroup"
              aria-label="Select star rating from 1 to 5"
              onMouseLeave={() => setHoverRating(0)}
            >
              {[1, 2, 3, 4, 5].map((starValue) => {
                const filled = starValue <= activeRating;
                return (
                  <button
                    key={starValue}
                    type="button"
                    role="radio"
                    aria-checked={rating === starValue}
                    aria-label={`${starValue} ${starValue === 1 ? "star" : "stars"} — ${RATING_LABELS[starValue]}`}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onFocus={() => setHoverRating(starValue)}
                    onBlur={() => setHoverRating(0)}
                    onClick={() => {
                      setRating(starValue);
                      if (fieldErrors.rating) {
                        setFieldErrors((prev) => ({ ...prev, rating: undefined }));
                      }
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCEAE8] bg-[#F7FAFA] transition-colors hover:border-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008F8F] cursor-pointer"
                  >
                    <Star
                      className={cn(
                        "h-5 w-5 transition-colors",
                        filled
                          ? "fill-amber-400 text-amber-400"
                          : "fill-transparent text-[#94A3B8]"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
              <span className="ml-1 text-[13px] font-medium text-[#526575]">
                {activeRating > 0
                  ? `${activeRating} / 5 · ${RATING_LABELS[activeRating]}`
                  : "Tap a star to rate"}
              </span>
            </div>
            {fieldErrors.rating && (
              <p role="alert" className="text-[12px] text-red-600">
                {fieldErrors.rating}
              </p>
            )}
          </fieldset>

          {/* 3. Review Message */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="review-message"
                className="block text-[13px] font-semibold text-[#123247]"
              >
                Review Message <span className="text-red-600">*</span>
              </label>
              <span className="text-[12px] text-[#64748B]">
                {reviewText.trim().length} / 1000
              </span>
            </div>
            <textarea
              id="review-message"
              rows={4}
              maxLength={1000}
              required
              value={reviewText}
              onChange={(e) => {
                setReviewText(e.target.value);
                if (fieldErrors.review_text) {
                  setFieldErrors((prev) => ({ ...prev, review_text: undefined }));
                }
              }}
              placeholder="Share what stood out about your visit (minimum 10 characters)…"
              aria-invalid={Boolean(fieldErrors.review_text)}
              aria-describedby={fieldErrors.review_text ? "err-review-text" : undefined}
              className="flex w-full rounded-lg border border-[#DCEAE8] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#123247] placeholder:text-[#94A3B8] transition-colors focus:border-[#008F8F] focus:outline-none aria-[invalid=true]:border-red-500"
            />
            {fieldErrors.review_text && (
              <p id="err-review-text" role="alert" className="text-[12px] text-red-600">
                {fieldErrors.review_text}
              </p>
            )}
          </div>

          {/* 4. Required Consent Checkbox */}
          <div className="space-y-1.5">
            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#DCEAE8] bg-[#F3FAF9] p-3 text-[13px] leading-relaxed text-[#123247]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  if (fieldErrors.consent_to_publish) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      consent_to_publish: undefined,
                    }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.consent_to_publish)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#008F8F]"
              />
              <span>
                I confirm this is my genuine experience and give Saruk Dental Care
                permission to display my feedback on its website.{" "}
                <span className="text-red-600">*</span>
              </span>
            </label>
            {fieldErrors.consent_to_publish && (
              <p role="alert" className="text-[12px] text-red-600">
                {fieldErrors.consent_to_publish}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={resetAndClose}
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#DCEAE8] bg-white px-5 text-[14px] font-semibold text-[#123247] transition-colors hover:bg-[#F3FAF9] disabled:opacity-55 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] disabled:pointer-events-none disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Submitting…</span>
                </>
              ) : (
                <span>Submit Review</span>
              )}
            </button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
}

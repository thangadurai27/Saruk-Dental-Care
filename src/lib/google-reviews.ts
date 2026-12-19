import { unstable_cache } from "next/cache";
import { cache } from "react";
import { VERIFIED_CLINIC_INFO } from "@/config/clinic";

export interface GoogleMapReviewItem {
  id: string;
  authorName: string;
  authorUri: string | null;
  rating: number;
  text: string;
  relativeTime: string | null;
  publishTime: string | null;
}

export interface GoogleReviewsResult {
  configured: boolean;
  source: "places_api" | "fallback";
  rating: number | null;
  reviewCount: number | null;
  googleMapsUrl: string;
  reviews: GoogleMapReviewItem[];
  errorCode: string | null;
}

interface PlacesApiV1Review {
  name?: string;
  relativePublishTimeDescription?: string;
  rating?: number;
  text?: { text?: string; languageCode?: string };
  originalText?: { text?: string; languageCode?: string };
  authorAttribution?: {
    displayName?: string;
    uri?: string;
    photoUri?: string;
  };
  publishTime?: string;
}

interface PlacesApiV1Response {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: PlacesApiV1Review[];
}

const DEFAULT_FALLBACK: GoogleReviewsResult = {
  configured: false,
  source: "fallback",
  rating: null,
  reviewCount: null,
  googleMapsUrl: VERIFIED_CLINIC_INFO.googleMapsListingUrl,
  reviews: [],
  errorCode: null,
};

const PLACE_DETAILS_REVALIDATE_SECONDS = 60 * 60 * 24; // 24h (~30 calls/month vs 1,000 free SKU cap)

/**
 * Server-only fetcher for Google Places API (New) Place Details.
 *
 * Security & Cost Guarantees:
 * - Reads GOOGLE_PLACES_API_KEY strictly from server environment variables (never NEXT_PUBLIC_*).
 * - Never exposes the key to browser bundles or API responses.
 * - Uses a minimal X-Goog-FieldMask and caches results for 24 hours (~30 calls/month),
 *   staying well inside Google's 1,000 free monthly Enterprise + Atmosphere calls
 *   (though Google Cloud Billing must be attached to activate the API key).
 * - Gracefully returns fallback state when unconfigured or if the request fails.
 */
const fetchGoogleReviewsCached = unstable_cache(
  async (): Promise<GoogleReviewsResult> => {
    const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
    const placeId = (
      process.env.GOOGLE_PLACE_ID?.trim() || VERIFIED_CLINIC_INFO.googlePlaceId
    ).trim();

    if (!apiKey || !placeId) {
      return DEFAULT_FALLBACK;
    }

    const endpoint = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;

    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
        },
        signal: AbortSignal.timeout(6000),
        next: { revalidate: PLACE_DETAILS_REVALIDATE_SECONDS },
      });

      if (!response.ok) {
        return {
          ...DEFAULT_FALLBACK,
          configured: true,
          errorCode: `HTTP_${response.status}`,
        };
      }

      const data = (await response.json()) as PlacesApiV1Response;

      const rawReviews = Array.isArray(data.reviews) ? data.reviews : [];
      const reviews: GoogleMapReviewItem[] = rawReviews
        .slice(0, 5)
        .map((item, idx) => {
          const text =
            item.text?.text?.trim() || item.originalText?.text?.trim() || "";
          const rating =
            typeof item.rating === "number" && Number.isFinite(item.rating)
              ? Math.max(1, Math.min(5, Math.round(item.rating)))
              : 0;
          const authorName = item.authorAttribution?.displayName?.trim() || "";
          return {
            id: item.name || `google-review-${idx}`,
            authorName,
            authorUri: item.authorAttribution?.uri?.trim() || null,
            rating,
            text,
            relativeTime: item.relativePublishTimeDescription?.trim() || null,
            publishTime: item.publishTime?.trim() || null,
          };
        })
        .filter((r) => Boolean(r.authorName) && r.rating >= 1 && r.rating <= 5);

      return {
        configured: true,
        source: "places_api",
        rating:
          typeof data.rating === "number" && Number.isFinite(data.rating)
            ? data.rating
            : null,
        reviewCount:
          typeof data.userRatingCount === "number" &&
          Number.isFinite(data.userRatingCount)
            ? data.userRatingCount
            : null,
        googleMapsUrl:
          data.googleMapsUri?.trim() || VERIFIED_CLINIC_INFO.googleMapsListingUrl,
        reviews,
        errorCode: null,
      };
    } catch {
      return {
        ...DEFAULT_FALLBACK,
        configured: true,
        errorCode: "NETWORK_ERROR",
      };
    }
  },
  ["google-places-reviews"],
  { revalidate: PLACE_DETAILS_REVALIDATE_SECONDS }
);

export const getLiveGoogleReviews = cache(fetchGoogleReviewsCached);

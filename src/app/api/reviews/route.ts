import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS, getFeaturedPatientReviews } from "@/lib/data";
import { checkRateLimit, getClientIp, releaseRateLimit } from "@/lib/rate-limit";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { sanitizeMultilineText, sanitizeText } from "@/lib/utils";
import { patientReviewSubmissionSchema } from "@/lib/validations/schemas";

export async function GET() {
  try {
    const reviews = await getFeaturedPatientReviews();
    return NextResponse.json(
      { reviews },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to load featured patient reviews right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let submissionKey: string | null = null;
  let dupKey: string | null = null;

  try {
    const ip = getClientIp(request);
    // Broad anti-flood guard before parsing JSON (does not lock out users fixing validation typos)
    const burstLimit = checkRateLimit(`review:burst:${ip}`, 30, 10 * 60 * 1000);
    if (!burstLimit.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests from this device. Please try again in ${Math.ceil(
            burstLimit.retryAfterSeconds / 60
          )} minute(s).`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    // Honeypot spam check
    if (
      typeof (body as Record<string, unknown>).website === "string" &&
      String((body as Record<string, unknown>).website).trim().length > 0
    ) {
      return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
    }

    const parsed = patientReviewSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || "Please check your review details and try again.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const displayName = sanitizeText(parsed.data.display_name);
    const reviewText = sanitizeMultilineText(parsed.data.review_text);
    const rating = parsed.data.rating;

    if (displayName.length < 2) {
      return NextResponse.json(
        { error: "Please enter a valid display name (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (reviewText.length < 10) {
      return NextResponse.json(
        { error: "Please share at least 10 characters about your experience." },
        { status: 400 }
      );
    }

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        { error: "Review storage is not connected yet. Please try again later." },
        { status: 503 }
      );
    }

    // Strict submission quota: only counted after validation passes
    const maxPerWindow = process.env.NODE_ENV === "development" ? 20 : 5;
    submissionKey = `review:submit:${ip}`;
    const submitLimit = checkRateLimit(submissionKey, maxPerWindow, 15 * 60 * 1000);
    if (!submitLimit.allowed) {
      submissionKey = null;
      return NextResponse.json(
        {
          error: `Too many review submissions from this device. Please try again in ${Math.ceil(
            submitLimit.retryAfterSeconds / 60
          )} minute(s).`,
        },
        { status: 429 }
      );
    }

    // Rapid duplicate fingerprint protection (even without service-role key)
    const fingerprint = `${ip}:${displayName.toLowerCase()}:${reviewText.slice(0, 80).toLowerCase()}`;
    dupKey = `review:dup:${fingerprint}`;
    const dupLimit = checkRateLimit(dupKey, 1, 15 * 60 * 1000);
    if (!dupLimit.allowed) {
      dupKey = null;
      releaseRateLimit(submissionKey);
      submissionKey = null;
      return NextResponse.json(
        {
          error:
            "It looks like you already submitted this review recently. Thank you for sharing your feedback!",
        },
        { status: 409 }
      );
    }

    // Optional server-side duplicate check using service role client (never exposed to client)
    const serviceClient = createServiceRoleClient();
    if (serviceClient) {
      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      const { data: existing, error: dupError } = await serviceClient
        .from("patient_reviews")
        .select("id")
        .eq("display_name", displayName)
        .eq("review_text", reviewText)
        .gte("created_at", fifteenMinutesAgo)
        .limit(1);

      if (dupError && (dupError.code === "PGRST205" || dupError.code === "42P01")) {
        releaseRateLimit(submissionKey);
        releaseRateLimit(dupKey);
        submissionKey = null;
        dupKey = null;
        return NextResponse.json(
          {
            error:
              "Patient reviews table is not initialized yet. Please ask the clinic administrator to run supabase/migrations/005_patient_reviews.sql in Supabase.",
          },
          { status: 503 }
        );
      }

      if (existing && existing.length > 0) {
        releaseRateLimit(submissionKey);
        submissionKey = null;
        return NextResponse.json(
          {
            error:
              "This review has already been submitted and is awaiting moderation. Thank you!",
          },
          { status: 409 }
        );
      }
    }

    // Insert strictly as pending, unfeatured, non-demo, consented — never trust client flags
    const supabase = await createClient();
    const { error } = await supabase.from("patient_reviews").insert({
      display_name: displayName,
      rating,
      review_text: reviewText,
      consent_to_publish: true,
      status: "pending",
      is_featured: false,
      is_demo: false,
    });

    if (error) {
      releaseRateLimit(submissionKey);
      releaseRateLimit(dupKey);
      submissionKey = null;
      dupKey = null;
      if (error.code === "PGRST205" || error.code === "42P01") {
        return NextResponse.json(
          {
            error:
              "Patient reviews table is not initialized yet. Please ask the clinic administrator to run supabase/migrations/005_patient_reviews.sql in Supabase.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: "Unable to save your review right now. Please try again later." },
        { status: 500 }
      );
    }

    // Refresh admin dashboard view without exposing pending review publicly
    revalidatePath("/admin/reviews");
    revalidateTag(CACHE_TAGS.reviews, "max");

    return NextResponse.json(
      {
        success: true,
        message:
          "Thank you for sharing your feedback! Your review has been received and will be reviewed by our team before any public display.",
      },
      { status: 201 }
    );
  } catch {
    if (submissionKey) releaseRateLimit(submissionKey);
    if (dupKey) releaseRateLimit(dupKey);
    return NextResponse.json(
      { error: "Something went wrong while submitting your review. Please try again." },
      { status: 500 }
    );
  }
}

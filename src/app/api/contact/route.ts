import { NextResponse } from "next/server";
import { VERIFIED_CLINIC_INFO } from "@/config/clinic";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { sanitizeMultilineText, sanitizeText } from "@/lib/utils";
import { contactEnquirySchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`contact:ip:${ip}`, 5, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Too many enquiries submitted. Please call ${VERIFIED_CLINIC_INFO.phoneDisplay} directly.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
    }

    const parsed = contactEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please check your enquiry details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        {
          error: `Enquiry database is not configured yet (missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY). Please call ${VERIFIED_CLINIC_INFO.phoneDisplay} or reach us on WhatsApp.`,
        },
        { status: 503 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase.from("contact_enquiries").insert({
      name: sanitizeText(parsed.data.name),
      phone: sanitizeText(parsed.data.phone),
      email: parsed.data.email ? sanitizeText(parsed.data.email) : "",
      subject: parsed.data.subject ? sanitizeText(parsed.data.subject) : "General Enquiry",
      message: sanitizeMultilineText(parsed.data.message),
      status: "new",
    });

    if (error) {
      console.error("[api/contact] Insert failed:", error);
      if (error.code === "PGRST205" || error.code === "42P01") {
        return NextResponse.json(
          {
            error: `Clinic enquiry table is not initialized in Supabase yet (run supabase/migrations/001_initial_schema.sql). Please call ${VERIFIED_CLINIC_INFO.phoneDisplay} or use WhatsApp.`,
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { error: "Unable to send your enquiry right now. Please try WhatsApp or phone." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for reaching out. Our team at Saruk Dental Care will respond soon.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[api/contact] Unexpected error:", error);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}

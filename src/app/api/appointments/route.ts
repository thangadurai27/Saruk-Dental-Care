import { after, NextResponse } from "next/server";
import { VERIFIED_CLINIC_INFO } from "@/config/clinic";
import { notifyStaffOfAppointment } from "@/lib/notifications";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { sanitizeMultilineText, sanitizeText } from "@/lib/utils";
import { appointmentRequestSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`appt:ip:${ip}`, 6, 10 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: `Too many appointment requests. Please try again in ${Math.ceil(
            ipLimit.retryAfterSeconds / 60
          )} minute(s) or call ${VERIFIED_CLINIC_INFO.phoneDisplay}.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    // Honeypot spam check
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
    }

    const parsed = appointmentRequestSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || "Please check your appointment details and try again.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const cleanPhone = sanitizeText(parsed.data.phone);
    const phoneLimit = checkRateLimit(`appt:phone:${cleanPhone}`, 3, 15 * 60 * 1000);
    if (!phoneLimit.allowed) {
      return NextResponse.json(
        {
          error: `A recent request from this phone number was already received. Please call ${VERIFIED_CLINIC_INFO.phoneDisplay} for urgent assistance.`,
        },
        { status: 429 }
      );
    }

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        {
          error: `Online booking storage is not connected yet. Please call ${VERIFIED_CLINIC_INFO.phoneDisplay} or contact us via WhatsApp to submit your request.`,
        },
        { status: 503 }
      );
    }

    const patientName = sanitizeText(parsed.data.patient_name);
    const email = parsed.data.email ? sanitizeText(parsed.data.email) : "";
    const preferredDate = parsed.data.preferred_date;
    const preferredTime = sanitizeText(parsed.data.preferred_time);
    const serviceId = parsed.data.service_id || null;
    const serviceInterest = parsed.data.service_interest
      ? sanitizeText(parsed.data.service_interest)
      : "General Consultation";
    const message = parsed.data.message ? sanitizeMultilineText(parsed.data.message) : "";

    // Prevent exact duplicate requests if service role client is available
    const serviceClient = createServiceRoleClient();
    if (serviceClient) {
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const { data: existing, error: dupError } = await serviceClient
        .from("appointments")
        .select("id")
        .eq("phone", cleanPhone)
        .eq("preferred_date", preferredDate)
        .eq("preferred_time", preferredTime)
        .eq("status", "pending")
        .gte("created_at", tenMinutesAgo)
        .limit(1);

      if (dupError && (dupError.code === "PGRST205" || dupError.code === "42P01")) {
        return NextResponse.json(
          {
            error: `Appointments database table is not initialized in Supabase yet (run supabase/migrations/001_initial_schema.sql). Please call ${VERIFIED_CLINIC_INFO.phoneDisplay} or use WhatsApp.`,
          },
          { status: 503 }
        );
      }

      if (existing && existing.length > 0) {
        return NextResponse.json(
          {
            error:
              "This appointment request has already been submitted. Our clinic staff will contact you shortly to confirm.",
          },
          { status: 409 }
        );
      }
    }

    const supabase = await createClient();
    let validatedServiceId = serviceId;
    if (validatedServiceId) {
      const { data: matchedService } = await supabase
        .from("services")
        .select("id")
        .eq("id", validatedServiceId)
        .eq("is_published", true)
        .maybeSingle();

      if (!matchedService) {
        validatedServiceId = null;
      }
    }

    const { error: insertError } = await supabase.from("appointments").insert({
      patient_name: patientName,
      phone: cleanPhone,
      email,
      preferred_date: preferredDate,
      preferred_time: preferredTime,
      service_id: validatedServiceId,
      service_interest: serviceInterest,
      message,
      status: "pending",
    });

    if (insertError) {
      console.error("[api/appointments] Insert failed:", insertError);
      if (insertError.code === "PGRST205" || insertError.code === "42P01") {
        return NextResponse.json(
          {
            error: `Appointments database table is not initialized in Supabase yet (run supabase/migrations/001_initial_schema.sql). Please call ${VERIFIED_CLINIC_INFO.phoneDisplay} or use WhatsApp.`,
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          error: `Unable to save your appointment request right now. Please call ${VERIFIED_CLINIC_INFO.phoneDisplay} or use WhatsApp.`,
        },
        { status: 500 }
      );
    }

    // Dispatch optional staff notifications without blocking the patient's HTTP response
    after(async () => {
      await notifyStaffOfAppointment({
        id: "submitted",
        patient_name: patientName,
        phone: cleanPhone,
        email,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        service_interest: serviceInterest,
        message,
      });
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Your appointment request has been received. Please note this is a request and not a confirmed booking—our clinic staff will contact you to confirm availability.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[api/appointments] Unexpected error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while processing your request." },
      { status: 500 }
    );
  }
}

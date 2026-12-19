"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck2, CheckCircle2, Info, MessageCircle, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import {
  PREFERRED_TIME_SLOTS,
  getWhatsAppUrl,
} from "@/config/clinic";
import { getTodayIsoDate } from "@/lib/utils";
import {
  appointmentRequestSchema,
  type AppointmentRequestInput,
} from "@/lib/validations/schemas";
import type { ServiceStatus } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";

export interface AppointmentServiceOption {
  id: string;
  title: string;
  slug: string;
  status?: ServiceStatus;
}

export function AppointmentForm({
  clinicName,
  phone,
  whatsappNumber,
  publishedServices,
  initialServiceSlug,
  compact = false,
}: {
  clinicName: string;
  phone: string;
  whatsappNumber: string;
  publishedServices: AppointmentServiceOption[];
  initialServiceSlug?: string;
  compact?: boolean;
}) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submittedData, setSubmittedData] = React.useState<AppointmentRequestInput | null>(null);
  const [lockedSubmitting, setLockedSubmitting] = React.useState(false);

  const selectableServices = publishedServices.filter((s) => s.status !== "unavailable");
  const matchedPublished = selectableServices.find((s) => s.slug === initialServiceSlug);
  const firstAvailable = selectableServices.find((s) => s.status === "available");

  const defaultServiceInterest = matchedPublished
    ? matchedPublished.title
    : firstAvailable?.title || selectableServices[0]?.title || "General Dental Consultation";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentRequestInput>({
    resolver: zodResolver(appointmentRequestSchema),
    mode: "onBlur",
    defaultValues: {
      patient_name: "",
      phone: "",
      email: "",
      preferred_date: getTodayIsoDate(),
      preferred_time: PREFERRED_TIME_SLOTS[0],
      service_id: matchedPublished?.id || "",
      service_interest: defaultServiceInterest,
      message: "",
      website: "",
    },
  });

  async function onSubmit(values: AppointmentRequestInput) {
    if (lockedSubmitting) return;
    setLockedSubmitting(true);
    setServerError(null);

    try {
      const matched = publishedServices.find((s) => s.title === values.service_interest);
      const payload: AppointmentRequestInput = {
        ...values,
        service_id: matched?.id || "",
      };

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        setServerError(
          data?.error ||
            `Could not submit your request. Please call ${phone} or message us on WhatsApp.`
        );
        return;
      }

      setSubmittedData(payload);
      reset();
    } catch {
      setServerError(
        `Network error while submitting your request. Please call ${phone} or message us on WhatsApp.`
      );
    } finally {
      setLockedSubmitting(false);
    }
  }

  if (submittedData) {
    const whatsappMessage = `Hello ${clinicName}, I just submitted an appointment request for ${submittedData.patient_name} on ${submittedData.preferred_date} (${submittedData.preferred_time}).`;
    const whatsappUrl = getWhatsAppUrl(whatsappMessage, whatsappNumber);

    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-[#DCEAE8] bg-[#F3FAF9] p-6 sm:p-8"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#008F8F] text-white">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-3">
            <h3 className="font-serif text-xl font-bold text-[#123247]">
              Appointment Request Received
            </h3>
            <p className="text-[15px] text-[#526575] leading-relaxed">
              Thank you, <strong className="text-[#123247]">{submittedData.patient_name}</strong>. Your enquiry for{" "}
              <strong className="text-[#123247]">{submittedData.preferred_date}</strong> ({submittedData.preferred_time}) has been recorded.
            </p>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-[14px] text-amber-900">
              <strong>Important:</strong> This is an appointment request, not a confirmed booking. Our clinic staff will contact you at{" "}
              <strong>{submittedData.phone}</strong> to confirm slot availability.
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#15803D] px-5 text-[14px] font-semibold text-white hover:bg-[#166534]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Follow Up on WhatsApp</span>
              </a>
              <Button
                variant="outline"
                onClick={() => setSubmittedData(null)}
              >
                Submit Another Request
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const serviceOptions =
    selectableServices.length > 0
      ? selectableServices.map((s) => ({
          value: s.title,
          label:
            s.status === "pending"
              ? `${s.title} (Enquiry)`
              : s.title,
        }))
      : [
          {
            value: "General Dental Consultation",
            label: "General Dental Consultation",
          },
        ];

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-labelledby="appointment-form-heading"
      className={
        compact
          ? "space-y-5"
          : "space-y-5 rounded-xl border border-[#DCEAE8] bg-white p-6 shadow-xs sm:p-8"
      }
    >
      {!compact && (
        <div className="flex items-start gap-3 rounded-lg border border-[#DCEAE8] bg-[#F3FAF9] p-4 text-[14px] text-[#07566A]">
          <Info className="h-5 w-5 shrink-0 text-[#008F8F] mt-0.5" aria-hidden="true" />
          <p>
            Submitting this form sends an <strong>appointment request</strong> to {clinicName}. Clinic staff will call or message you to confirm availability. Please avoid entering sensitive medical history here.
          </p>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] font-medium text-red-800"
        >
          {serverError}
        </div>
      )}

      {/* Anti-spam honeypot field */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="appt-website">Website</label>
        <input
          id="appt-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="patient_name" className="block text-[14px] font-semibold text-[#123247]">
            Patient Name <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <Input
            id="patient_name"
            autoComplete="name"
            required
            aria-invalid={Boolean(errors.patient_name)}
            aria-describedby={errors.patient_name ? "patient_name_error" : undefined}
            placeholder="Enter patient's full name"
            {...register("patient_name")}
          />
          {errors.patient_name && (
            <p id="patient_name_error" className="text-xs font-medium text-red-600">
              {errors.patient_name.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="phone" className="block text-[14px] font-semibold text-[#123247]">
            Phone Number <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={
              errors.phone ? "phone_error" : !compact ? "phone_help" : undefined
            }
            placeholder="e.g., +91 98765 43210"
            {...register("phone")}
          />
          {!compact && (
            <p id="phone_help" className="text-[13px] text-[#526575]">
              Our staff will call this number to confirm your appointment.
            </p>
          )}
          {errors.phone && (
            <p id="phone_error" className="text-xs font-medium text-red-600">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-[14px] font-semibold text-[#123247]">
            Email Address <span className="text-xs font-normal text-[#526575]">(Optional)</span>
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email_error" : undefined}
            placeholder="you@example.com"
            {...register("email")}
          />
          {errors.email && (
            <p id="email_error" className="text-xs font-medium text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="service_interest" className="block text-[14px] font-semibold text-[#123247]">
            Treatment / Visit Interest
          </label>
          <Select id="service_interest" {...register("service_interest")}>
            {serviceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="preferred_date" className="block text-[14px] font-semibold text-[#123247]">
            Preferred Date <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <Input
            id="preferred_date"
            type="date"
            min={getTodayIsoDate()}
            required
            aria-invalid={Boolean(errors.preferred_date)}
            aria-describedby={errors.preferred_date ? "date_error" : undefined}
            {...register("preferred_date")}
          />
          {errors.preferred_date && (
            <p id="date_error" className="text-xs font-medium text-red-600">
              {errors.preferred_date.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="preferred_time" className="block text-[14px] font-semibold text-[#123247]">
            Preferred Time Window <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <Select
            id="preferred_time"
            required
            aria-invalid={Boolean(errors.preferred_time)}
            {...register("preferred_time")}
          >
            {PREFERRED_TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </Select>
          {errors.preferred_time && (
            <p className="text-xs font-medium text-red-600">
              {errors.preferred_time.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="message" className="block text-[14px] font-semibold text-[#123247]">
          Additional Notes <span className="text-xs font-normal text-[#526575]">(Optional)</span>
        </label>
        <Textarea
          id="message"
          rows={compact ? 3 : 4}
          placeholder="Briefly describe your preferred callback time or general enquiry (avoid sensitive medical history)…"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message_error" : undefined}
          {...register("message")}
        />
        {errors.message && (
          <p id="message_error" className="text-xs font-medium text-red-600">
            {errors.message.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
        <Button
          type="submit"
          size="lg"
          className={compact ? "w-full sm:w-full" : undefined}
          disabled={isSubmitting || lockedSubmitting}
        >
          <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
          <span>{isSubmitting || lockedSubmitting ? "Submitting Request…" : "Submit Appointment Request"}</span>
        </Button>

        {!compact && (
          <a
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-[#008F8F] hover:underline"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Or call {phone}</span>
          </a>
        )}
      </div>
    </form>
  );
}

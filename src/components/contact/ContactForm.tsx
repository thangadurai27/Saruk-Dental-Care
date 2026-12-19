"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Mail, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import {
  contactEnquirySchema,
  type ContactEnquiryInput,
} from "@/lib/validations/schemas";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";

const SUBJECT_OPTIONS = [
  "General Enquiry",
  "Appointment Enquiry",
  "Dental Service Enquiry",
  "Other",
] as const;

export function ContactForm({ phone }: { phone: string }) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactEnquiryInput>({
    resolver: zodResolver(contactEnquirySchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      subject: "General Enquiry",
      message: "",
      website: "",
    },
  });

  async function onSubmit(values: ContactEnquiryInput) {
    setServerError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (!response.ok) {
        setServerError(data?.error || `Failed to send enquiry. Please call ${phone}.`);
        return;
      }
      setSubmitted(true);
      reset();
    } catch {
      setServerError(`Network error. Please call ${phone} or reach us on WhatsApp.`);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="space-y-4 rounded-2xl border border-[#DCEAE8] bg-[#EAF7F5]/65 p-6 sm:p-8"
      >
        <div className="flex items-center gap-3 text-[#008F8F]">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#008F8F] shadow-2xs">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="font-serif text-[22px] font-bold text-[#123247]">
            Enquiry Sent Successfully
          </h2>
        </div>
        <p className="text-[15px] leading-[1.65] text-[#526575]">
          Thank you for contacting Saruk Dental Care. Our clinic team will get back to you
          shortly.
        </p>
        <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-2xl border border-[#DCEAE8] bg-white p-6 shadow-2xs sm:p-8"
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF7F5] text-[#008F8F]">
            <Mail className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <h2 className="font-serif text-[22px] font-bold text-[#123247]">
            Send Us an Enquiry
          </h2>
        </div>
        <p className="text-[15px] leading-[1.6] text-[#526575]">
          Have a question? Send us a message and our clinic team will get back to you.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          {serverError}
        </div>
      )}

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" type="text" tabIndex={-1} {...register("website")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact_name" className="block text-[14px] font-semibold text-[#123247]">
            Full Name <span className="text-red-600">*</span>
          </label>
          <Input
            id="contact_name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
            placeholder="Enter your name"
          />
          {errors.name && (
            <p className="text-xs font-medium text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact_phone" className="block text-[14px] font-semibold text-[#123247]">
            Phone Number <span className="text-red-600">*</span>
          </label>
          <Input
            id="contact_phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
            placeholder="+91 98765 43210"
          />
          {errors.phone && (
            <p className="text-xs font-medium text-red-600">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact_email" className="block text-[14px] font-semibold text-[#123247]">
            Email Address{" "}
            <span className="text-xs font-normal text-[#526575]">(Optional)</span>
          </label>
          <Input
            id="contact_email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
            placeholder="you@example.com"
          />
          {errors.email && (
            <p className="text-xs font-medium text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact_subject" className="block text-[14px] font-semibold text-[#123247]">
            Subject
          </label>
          <Select id="contact_subject" {...register("subject")}>
            {SUBJECT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact_message" className="block text-[14px] font-semibold text-[#123247]">
          Message <span className="text-red-600">*</span>
        </label>
        <Textarea
          id="contact_message"
          rows={5}
          aria-invalid={Boolean(errors.message)}
          {...register("message")}
          placeholder="Type your message here…"
        />
        {errors.message && (
          <p className="text-xs font-medium text-red-600">{errors.message.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="h-11 px-6">
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{isSubmitting ? "Sending…" : "Send Enquiry"}</span>
        {!isSubmitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
      </Button>
    </form>
  );
}

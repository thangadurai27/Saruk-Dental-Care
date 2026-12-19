interface AppointmentNotificationPayload {
  id: string;
  patient_name: string;
  phone: string;
  email?: string | null;
  preferred_date: string;
  preferred_time: string;
  service_interest?: string | null;
  message?: string | null;
}

export interface NotificationResult {
  webhookSent: boolean;
  emailSent: boolean;
}

/**
 * Notifies clinic staff via configured server-side integrations (Webhook and/or Resend Email).
 * Failures are logged safely without failing the patient's submitted request.
 */
export async function notifyStaffOfAppointment(
  payload: AppointmentNotificationPayload
): Promise<NotificationResult> {
  const result: NotificationResult = {
    webhookSent: false,
    emailSent: false,
  };

  const webhookUrl = process.env.STAFF_NOTIFICATION_WEBHOOK_URL;
  if (webhookUrl && webhookUrl.startsWith("https://")) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "appointment_request.created",
          clinic: "Saruk Dental Care",
          appointment: {
            id: payload.id,
            patient_name: payload.patient_name,
            phone: payload.phone,
            preferred_date: payload.preferred_date,
            preferred_time: payload.preferred_time,
            service_interest: payload.service_interest || "General Consultation",
          },
          text: `New Appointment Request at Saruk Dental Care\nPatient: ${payload.patient_name}\nPhone: ${payload.phone}\nPreferred Date: ${payload.preferred_date} (${payload.preferred_time})\nService Interest: ${payload.service_interest || "Not specified"}`,
        }),
      });
      result.webhookSent = response.ok;
    } catch (error) {
      console.error("[notifications] Webhook dispatch failed:", error);
    }
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const recipientEmail = process.env.CLINIC_NOTIFICATION_EMAIL;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Saruk Dental Care <no-reply@sarukdentalcare.in>";

  if (resendApiKey && recipientEmail) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipientEmail],
          subject: `New Appointment Request: ${payload.patient_name} (${payload.preferred_date})`,
          text: [
            "New Appointment Request — Saruk Dental Care",
            "",
            `Patient Name: ${payload.patient_name}`,
            `Phone: ${payload.phone}`,
            `Email: ${payload.email || "Not provided"}`,
            `Preferred Date: ${payload.preferred_date}`,
            `Preferred Time: ${payload.preferred_time}`,
            `Treatment Interest: ${payload.service_interest || "General Consultation"}`,
            `Message: ${payload.message || "None"}`,
            "",
            "Status: Pending clinic confirmation",
            "Please log in to the Admin Dashboard to confirm or follow up with the patient.",
          ].join("\n"),
        }),
      });
      result.emailSent = response.ok;
    } catch (error) {
      console.error("[notifications] Email dispatch failed:", error);
    }
  }

  return result;
}

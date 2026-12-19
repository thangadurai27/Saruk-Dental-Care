import { VERIFIED_CLINIC_INFO, getWhatsAppUrl } from "@/config/clinic";
import type { ClinicSettings, Service } from "@/types/database";

export type ChatLanguage = "en" | "ta";

export interface ChatbotReply {
  reply: string;
  suggestedActions?: {
    label: string;
    href: string;
    external?: boolean;
  }[];
  provider: "faq-fallback" | "gemini" | "openai";
}

function buildFaqContext(settings: ClinicSettings, services: Service[]) {
  const publishedList =
    services.length > 0
      ? services.map((s) => `- ${s.title}: ${s.short_description || s.overview}`).join("\n")
      : "No specific treatments are currently published on the website; patients may enquire directly with the clinic.";

  return `
Clinic Name: ${settings.clinic_name}
Address: ${settings.address}
Google Plus Code: ${settings.google_plus_code}
Phone: ${settings.phone}
Google Rating: ${settings.google_rating} / 5 (${settings.google_review_count} Google reviews)
Working Hours:
- Monday to Saturday: ${settings.opening_hours.monday}
- Sunday: ${settings.opening_hours.sunday}
Published Treatments:
${publishedList}
`.trim();
}

export function getPredefinedFaqResponse(
  query: string,
  language: ChatLanguage,
  settings: ClinicSettings,
  services: Service[]
): ChatbotReply {
  const q = query.toLowerCase();
  const whatsappUrl = getWhatsAppUrl(
    VERIFIED_CLINIC_INFO.whatsappDefaultMessage,
    settings.whatsapp_number
  );

  // Medical symptom / prescription guardrails
  const medicalKeywords = [
    "pain",
    "bleeding",
    "swelling",
    "medicine",
    "tablet",
    "antibiotic",
    "painkiller",
    "diagnose",
    "infection",
    "fever",
    "வலி",
    "வீக்கம்",
    "மருந்து",
    "மாத்திரை",
    "ரத்தம்",
  ];
  if (medicalKeywords.some((k) => q.includes(k))) {
    return {
      provider: "faq-fallback",
      reply:
        language === "ta"
          ? `பல் வலி அல்லது உடல்நலம் தொடர்பான கேள்விகளுக்கு இணையதள உதவியாளரால் மருத்துவ ஆலோசனையோ மருந்துகளோ பரிந்துரைக்க முடியாது. தயவுசெய்து ${settings.clinic_name} மருத்துவரை நேரடியாக அணுகவும் அல்லது ${settings.phone} என்ற எண்ணில் தொடர்பு கொள்ளவும்.`
          : `I cannot provide a medical diagnosis or prescribe medications. For toothache, swelling, or clinical symptoms, please consult a qualified dentist at ${settings.clinic_name} directly by calling ${settings.phone} or requesting an appointment.`,
      suggestedActions: [
        { label: language === "ta" ? "நேரம் கோரவும்" : "Request Appointment", href: "/appointment" },
        { label: "WhatsApp", href: whatsappUrl, external: true },
      ],
    };
  }

  // Hours
  if (
    q.includes("hour") ||
    q.includes("time") ||
    q.includes("open") ||
    q.includes("sunday") ||
    q.includes("timing") ||
    q.includes("நேரம்") ||
    q.includes("திறந்திருக்கும்") ||
    q.includes("ஞாயிறு")
  ) {
    return {
      provider: "faq-fallback",
      reply:
        language === "ta"
          ? `${settings.clinic_name} செயல்படும் நேரம்:\n• திங்கள் – சனி: ${settings.opening_hours.monday}\n• ஞாயிறு: ${settings.opening_hours.sunday}`
          : `${settings.clinic_name} is open:\n• Monday – Saturday: ${settings.opening_hours.monday}\n• Sunday: ${settings.opening_hours.sunday}`,
      suggestedActions: [
        { label: language === "ta" ? "நேரம் கோரவும்" : "Request Appointment", href: "/appointment" },
      ],
    };
  }

  // Address / Location / Map
  if (
    q.includes("address") ||
    q.includes("location") ||
    q.includes("where") ||
    q.includes("map") ||
    q.includes("kinathukadavu") ||
    q.includes("vadaputhur") ||
    q.includes("முகவரி") ||
    q.includes("எங்கே") ||
    q.includes("இடம்")
  ) {
    return {
      provider: "faq-fallback",
      reply:
        language === "ta"
          ? `முகவரி: ${settings.address}\nGoogle Plus Code: ${settings.google_plus_code}`
          : `Our clinic is located at:\n${settings.address}\nGoogle Plus Code: ${settings.google_plus_code}`,
      suggestedActions: [
        {
          label: language === "ta" ? "தொடர்பு & வரைபடம்" : "View Map & Contact",
          href: "/contact",
        },
      ],
    };
  }

  // Phone / WhatsApp / Contact
  if (
    q.includes("phone") ||
    q.includes("call") ||
    q.includes("contact") ||
    q.includes("whatsapp") ||
    q.includes("number") ||
    q.includes("தொலைபேசி") ||
    q.includes("எண்") ||
    q.includes("வாட்ஸ்அப்")
  ) {
    return {
      provider: "faq-fallback",
      reply:
        language === "ta"
          ? `நீங்கள் ${settings.phone} என்ற எண்ணில் அழைக்கலாம் அல்லது WhatsApp மூலம் ${settings.clinic_name} உடன் தொடர்பு கொள்ளலாம்.`
          : `You can reach ${settings.clinic_name} by phone at ${settings.phone} or chat with our team on WhatsApp.`,
      suggestedActions: [
        { label: `Call ${settings.phone}`, href: `tel:${settings.phone.replace(/[^\d+]/g, "")}`, external: true },
        { label: "Chat on WhatsApp", href: whatsappUrl, external: true },
      ],
    };
  }

  // Appointment
  if (
    q.includes("book") ||
    q.includes("appointment") ||
    q.includes("slot") ||
    q.includes("visit") ||
    q.includes("முன்பதிவு") ||
    q.includes("அப்பாயிண்ட்மெண்ட்")
  ) {
    return {
      provider: "faq-fallback",
      reply:
        language === "ta"
          ? `நீங்கள் எங்கள் இணையதளத்தில் அப்பாயிண்ட்மெண்ட் கோரிக்கை படிவத்தை நிரப்பலாம். இது ஒரு கோரிக்கை மட்டுமே; மருத்துவமனை ஊழியர்கள் நேரத்தை உறுதிப்படுத்திய பின்னரே உறுதி செய்யப்படும்.`
          : `You can submit an appointment enquiry online using our appointment form. Please note that online submissions are requests — our clinic staff will call or message you to confirm availability.`,
      suggestedActions: [
        { label: language === "ta" ? "அப்பாயிண்ட்மெண்ட் படிவம்" : "Open Appointment Form", href: "/appointment" },
        { label: "WhatsApp Handover", href: whatsappUrl, external: true },
      ],
    };
  }

  // Treatments / Services
  if (
    q.includes("service") ||
    q.includes("treatment") ||
    q.includes("clean") ||
    q.includes("root") ||
    q.includes("implant") ||
    q.includes("brace") ||
    q.includes("சிகிச்சை") ||
    q.includes("சேவை")
  ) {
    if (services.length > 0) {
      const names = services.map((s) => s.title).join(", ");
      return {
        provider: "faq-fallback",
        reply:
          language === "ta"
            ? `${settings.clinic_name} வழங்கும் அங்கீகரிக்கப்பட்ட சேவைகள்: ${names}. கூடுதல் விவரங்களுக்கு எங்கள் சேவைகள் பக்கத்தைப் பார்க்கவும் அல்லது மருத்துவமனையைத் தொடர்பு கொள்ளவும்.`
            : `Clinic-confirmed services currently listed on our website include: ${names}. Visit our Services page or message us on WhatsApp for consultation enquiries.`,
        suggestedActions: [
          { label: language === "ta" ? "சேவைகள் பக்கம்" : "View Services", href: "/services" },
          { label: "WhatsApp", href: whatsappUrl, external: true },
        ],
      };
    }

    return {
      provider: "faq-fallback",
      reply:
        language === "ta"
          ? `தற்போது குறிப்பிட்ட சிகிச்சை விவரங்கள் மருத்துவமனை நிர்வாகத்தால் புதுப்பிக்கப்பட்டு வருகின்றன. குறிப்பிட்ட பல் சிகிச்சை குறித்த தகவலுக்கு ${settings.phone} எண்ணில் அழைக்கவும் அல்லது WhatsApp மூலம் கேட்கவும்.`
          : `Confirmed treatment details are updated directly by the clinic team. Please call ${settings.phone} or message us on WhatsApp to confirm specific dental procedures and consultation availability.`,
      suggestedActions: [
        { label: language === "ta" ? "சேவைகள் பக்கம்" : "Services Overview", href: "/services" },
        { label: "WhatsApp", href: whatsappUrl, external: true },
      ],
    };
  }

  // Default greeting / overview
  return {
    provider: "faq-fallback",
    reply:
      language === "ta"
        ? `வணக்கம்! ${settings.clinic_name} உதவியாளருக்கு வரவேற்கிறோம். மருத்துவமனை நேரம், முகவரி, தொலைபேசி எண் (${settings.phone}), அல்லது அப்பாயிண்ட்மெண்ட் கோரிக்கை குறித்து என்னிடம் கேட்கலாம்.`
        : `Hello! Welcome to ${settings.clinic_name} (Kinathukadavu). I can help with clinic opening hours, address & directions, contact details (${settings.phone}), or submitting an appointment enquiry.`,
    suggestedActions: [
      { label: language === "ta" ? "நேரம் கோரவும்" : "Request Appointment", href: "/appointment" },
      { label: "Chat on WhatsApp", href: whatsappUrl, external: true },
    ],
  };
}

export async function generateAssistantReply(
  userMessage: string,
  language: ChatLanguage,
  settings: ClinicSettings,
  services: Service[]
): Promise<ChatbotReply> {
  const faqFallback = getPredefinedFaqResponse(userMessage, language, settings, services);
  const whatsappUrl = getWhatsAppUrl(
    VERIFIED_CLINIC_INFO.whatsappDefaultMessage,
    settings.whatsapp_number
  );

  const systemPrompt = `You are the bilingual (English and Tamil) clinic FAQ assistant for ${settings.clinic_name}.
Strict Rules:
1. Only use the verified clinic facts provided below. Never invent doctor names, prices, equipment, or unconfirmed treatments.
2. Never provide a medical diagnosis, never prescribe medications, and never promise treatment outcomes. For clinical questions, advise consulting a qualified dentist at ${settings.clinic_name}.
3. Never say an appointment is confirmed — state that online bookings are requests subject to staff confirmation.
4. Respond concisely in ${language === "ta" ? "Tamil (தமிழ்)" : "English"}.

Verified Clinic Facts:
${buildFaqContext(settings, services)}`;

  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (geminiApiKey) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: userMessage }] }],
            generationConfig: { temperature: 0.2, maxOutputTokens: 320 },
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return {
            provider: "gemini",
            reply: text,
            suggestedActions: [
              { label: language === "ta" ? "நேரம் கோரவும்" : "Request Appointment", href: "/appointment" },
              { label: "WhatsApp", href: whatsappUrl, external: true },
            ],
          };
        }
      }
    } catch (error) {
      console.error("[chatbot] Gemini provider failed, falling back to FAQ:", error);
    }
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.2,
          max_tokens: 320,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) {
          return {
            provider: "openai",
            reply: text,
            suggestedActions: [
              { label: language === "ta" ? "நேரம் கோரவும்" : "Request Appointment", href: "/appointment" },
              { label: "WhatsApp", href: whatsappUrl, external: true },
            ],
          };
        }
      }
    } catch (error) {
      console.error("[chatbot] OpenAI provider failed, falling back to FAQ:", error);
    }
  }

  return faqFallback;
}

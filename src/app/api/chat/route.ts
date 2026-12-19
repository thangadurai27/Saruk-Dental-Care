import { NextResponse } from "next/server";
import { generateAssistantReply } from "@/lib/chatbot";
import { getClinicSettings, getPublishedServices } from "@/lib/data";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/utils";
import { chatMessageSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`chat:ip:${ip}`, 25, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many messages. Please wait a moment before asking again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = chatMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid question." },
        { status: 400 }
      );
    }

    const [settings, services] = await Promise.all([
      getClinicSettings(),
      getPublishedServices(),
    ]);

    const response = await generateAssistantReply(
      sanitizeText(parsed.data.message),
      parsed.data.language,
      settings,
      services
    );

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("[api/chat] Error:", error);
    return NextResponse.json(
      { error: "Assistant is temporarily unavailable. Please use WhatsApp or call us." },
      { status: 500 }
    );
  }
}

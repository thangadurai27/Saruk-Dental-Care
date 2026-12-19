"use client";

import dynamic from "next/dynamic";
import type { ClinicChatbotProps } from "@/components/chatbot/ClinicChatbot";

const DynamicClinicChatbot = dynamic(
  () => import("@/components/chatbot/ClinicChatbot").then((m) => m.ClinicChatbot),
  { ssr: false }
);

export function LazyClinicChatbot(props: ClinicChatbotProps) {
  return <DynamicClinicChatbot {...props} />;
}

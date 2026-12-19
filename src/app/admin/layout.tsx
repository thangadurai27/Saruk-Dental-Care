import type { Metadata } from "next";
import { Inter } from "next/font/google";

export const metadata: Metadata = {
  title: {
    default: "Admin Portal | Saruk Dental Care",
    template: "%s | Admin Portal | Saruk Dental Care",
  },
  robots: {
    index: false,
    follow: false,
  },
};

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${inter.variable} admin-theme min-h-dvh w-full max-w-full overflow-x-clip bg-[#F7F9FA] font-sans text-[14px] leading-normal text-[#193442] antialiased`}
    >
      {children}
    </div>
  );
}

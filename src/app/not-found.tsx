import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#E6F4F1]/45 px-4 text-center">
      <div className="max-w-md space-y-4 rounded-3xl border border-[#C5E3DC] bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wider text-[#0F766E]">404</p>
        <h1 className="text-2xl font-extrabold text-[#164E63]">Page Not Found</h1>
        <p className="text-sm text-[#4B5563]">
          The page you are looking for may have moved or is not currently published.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0D645D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Saruk Dental Care</span>
        </Link>
      </div>
    </div>
  );
}

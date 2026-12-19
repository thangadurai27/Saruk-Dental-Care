const BUCKET_MARKER = "/storage/v1/object/public/clinic-media/";

export function extractClinicMediaPath(publicUrl?: string | null): string | null {
  if (!publicUrl || typeof publicUrl !== "string") return null;
  const idx = publicUrl.indexOf(BUCKET_MARKER);
  if (idx === -1) return null;
  const rawPath = publicUrl.slice(idx + BUCKET_MARKER.length).split("?")[0]?.trim();
  if (!rawPath || rawPath.includes("..")) return null;
  return decodeURIComponent(rawPath);
}

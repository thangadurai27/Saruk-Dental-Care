import { NextResponse } from "next/server";
import { extractClinicMediaPath } from "@/lib/storage";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const ALLOWED_FOLDERS = new Set(["doctors", "services", "gallery", "blog", "hero"]);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

async function uploadToClinicMedia(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: File,
  objectPath: string
) {
  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("clinic-media")
    .upload(objectPath, arrayBuffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data: publicUrlData } = supabase.storage
    .from("clinic-media")
    .getPublicUrl(objectPath);

  return publicUrlData.publicUrl;
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (!auth.isAdmin) {
      return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const originalFile = formData.get("originalFile");
    const folderRaw = String(formData.get("folder") || "gallery");
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "gallery";
    const replaceUrlsRaw = formData.get("replaceUrls");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Allowed formats: JPEG, PNG, WebP, AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Cropped image exceeds the 5 MB upload limit." },
        { status: 400 }
      );
    }

    if (originalFile instanceof File) {
      if (!ALLOWED_MIME_TYPES.has(originalFile.type)) {
        return NextResponse.json(
          { error: "Invalid original image type. Allowed formats: JPEG, PNG, WebP, AVIF." },
          { status: 400 }
        );
      }
      if (originalFile.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "Original image exceeds the 5 MB upload limit." },
          { status: 400 }
        );
      }
    }

    const supabase = await createClient();
    const stamp = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    const ext = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1];
    const croppedPath = `${folder}/${stamp}.${ext}`;

    let url: string;
    try {
      url = await uploadToClinicMedia(supabase, file, croppedPath);
    } catch (uploadError) {
      console.error("[api/admin/upload] Cropped upload failed:", uploadError);
      return NextResponse.json(
        { error: "Image upload failed. Verify Supabase storage bucket 'clinic-media' exists." },
        { status: 500 }
      );
    }

    let originalUrl: string | undefined;
    if (originalFile instanceof File) {
      const origExt =
        originalFile.type.split("/")[1] === "jpeg"
          ? "jpg"
          : originalFile.type.split("/")[1];
      const origPath = `originals/${folder}/${stamp}.${origExt}`;
      try {
        originalUrl = await uploadToClinicMedia(supabase, originalFile, origPath);
      } catch (origErr) {
        console.error("[api/admin/upload] Original image upload failed:", origErr);
        // Clean up cropped upload so we don't leave partial state if original fails
        await supabase.storage.from("clinic-media").remove([croppedPath]);
        return NextResponse.json(
          { error: "Original image upload failed. Please try a smaller file." },
          { status: 500 }
        );
      }
    }

    // Best-effort cleanup of replaced files in clinic-media to prevent orphan duplicates
    if (typeof replaceUrlsRaw === "string" && replaceUrlsRaw.trim()) {
      try {
        const parsed = JSON.parse(replaceUrlsRaw) as unknown;
        if (Array.isArray(parsed)) {
          const pathsToRemove = parsed
            .map((item) => (typeof item === "string" ? extractClinicMediaPath(item) : null))
            .filter((p): p is string => Boolean(p && p !== croppedPath));
          if (pathsToRemove.length > 0) {
            await supabase.storage.from("clinic-media").remove(pathsToRemove);
          }
        }
      } catch {
        // Ignore malformed replaceUrls without failing the upload
      }
    }

    return NextResponse.json({ url, originalUrl }, { status: 201 });
  } catch (error) {
    console.error("[api/admin/upload] Unexpected error:", error);
    return NextResponse.json({ error: "Unexpected upload error." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (!auth.isAdmin) {
      return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const urls = Array.isArray(body?.urls) ? body.urls : [];
    const paths = urls
      .map((u: unknown) => (typeof u === "string" ? extractClinicMediaPath(u) : null))
      .filter((p: string | null): p is string => Boolean(p));

    if (paths.length === 0) {
      return NextResponse.json({ removed: 0 }, { status: 200 });
    }

    const supabase = await createClient();
    const { error } = await supabase.storage.from("clinic-media").remove(paths);
    if (error) {
      console.error("[api/admin/upload] Delete failed:", error);
      return NextResponse.json({ error: "Failed to remove storage objects." }, { status: 500 });
    }

    return NextResponse.json({ removed: paths.length }, { status: 200 });
  } catch (error) {
    console.error("[api/admin/upload] Unexpected delete error:", error);
    return NextResponse.json({ error: "Unexpected delete error." }, { status: 500 });
  }
}

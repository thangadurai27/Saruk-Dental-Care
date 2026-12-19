"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Crop,
  Image as ImageIcon,
  Images,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  deleteGalleryItemAction,
  reorderGalleryItemsAction,
  saveGalleryItemAction,
} from "@/app/admin/actions";
import type { CropSaveResult } from "@/components/admin/ImageCropEditorModal";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

const ImageCropEditorModal = dynamic(
  () =>
    import("@/components/admin/ImageCropEditorModal").then(
      (mod) => mod.ImageCropEditorModal
    ),
  { ssr: false }
);
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminBanner,
  ConfirmDialog,
  EmptyState,
  FormField,
  PrimaryButton,
  SecondaryButton,
} from "@/components/admin/ui";
import { ModalDialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type {
  GalleryCategory,
  GalleryItem,
  ImageCropMetadata,
} from "@/types/database";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_SOURCE_SIZE = 10 * 1024 * 1024; // 10 MB pre-crop source

interface BatchQueueItem {
  localId: string;
  file: File;
  objectUrl: string;
  caption: string;
  altText: string;
  category: GalleryCategory;
  croppedUrl?: string;
  originalUrl?: string;
  cropMetadata?: ImageCropMetadata | null;
  status: "pending" | "uploading" | "saved" | "error";
  errorMessage?: string;
}

export function GalleryManager({ initialItems }: { initialItems: GalleryItem[] }) {
  const router = useRouter();

  // Single add/edit modal state
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<GalleryItem | null>(null);
  const [imageUrl, setImageUrl] = React.useState("");
  const [originalImageUrl, setOriginalImageUrl] = React.useState("");
  const [imageCrop, setImageCrop] = React.useState<ImageCropMetadata | null>(null);
  const [caption, setCaption] = React.useState("");
  const [altText, setAltText] = React.useState("");
  const [category, setCategory] = React.useState<GalleryCategory>("Clinic");
  const [isPublished, setIsPublished] = React.useState(true);
  const [displayOrder, setDisplayOrder] = React.useState(0);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Global busy, feedback, delete dialog
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "warning" | "error";
    message: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<GalleryItem | null>(null);

  // Drag & drop + multi-upload queue + quick crop
  const [isDragging, setIsDragging] = React.useState(false);
  const [quickCropItem, setQuickCropItem] = React.useState<GalleryItem | null>(null);
  const [batchQueue, setBatchQueue] = React.useState<BatchQueueItem[]>([]);
  const [activeBatchItem, setActiveBatchItem] = React.useState<BatchQueueItem | null>(null);
  const multiInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    return () => {
      batchQueue.forEach((item) => URL.revokeObjectURL(item.objectUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function queueFiles(files: File[]) {
    if (files.length === 0) return;
    setFeedback(null);

    const valid: BatchQueueItem[] = [];
    const rejected: string[] = [];

    files.forEach((file, idx) => {
      if (!ALLOWED_TYPES.has(file.type)) {
        rejected.push(`${file.name} (unsupported format — use JPG, PNG, or WebP)`);
        return;
      }
      if (file.size > MAX_SOURCE_SIZE) {
        rejected.push(`${file.name} (exceeds 10 MB limit)`);
        return;
      }
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
      valid.push({
        localId: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        objectUrl: URL.createObjectURL(file),
        caption: cleanName,
        altText: cleanName,
        category: "Clinic",
        status: "pending",
      });
    });

    if (rejected.length > 0) {
      setFeedback({
        type: "warning",
        message: `Skipped: ${rejected.join(", ")}`,
      });
    }

    if (valid.length > 0) {
      setBatchQueue((prev) => [...prev, ...valid]);
      if (!activeBatchItem) {
        setActiveBatchItem(valid[0]);
      }
    }
  }

  function handleMultiFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    queueFiles(files);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files || []);
    queueFiles(files);
  }

  function openNew() {
    setEditing(null);
    setImageUrl("");
    setOriginalImageUrl("");
    setImageCrop(null);
    setCaption("");
    setAltText("");
    setCategory("Clinic");
    setIsPublished(true);
    setDisplayOrder(initialItems.length + 1);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setEditing(item);
    setImageUrl(item.image_url);
    setOriginalImageUrl(item.original_image_url || "");
    setImageCrop(item.image_crop || null);
    setCaption(item.caption);
    setAltText(item.alt_text || item.caption || "");
    setCategory(item.category);
    setIsPublished(item.is_published);
    setDisplayOrder(item.display_order || 0);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl.trim()) {
      setFormError("Please upload or select an image before saving.");
      return;
    }

    setBusy(true);
    setFormError(null);
    setFeedback(null);

    const res = await saveGalleryItemAction(editing?.id || null, {
      image_url: imageUrl,
      original_image_url: originalImageUrl,
      image_crop: imageCrop,
      caption,
      alt_text: altText || caption,
      category,
      is_published: isPublished,
      display_order: displayOrder,
    });
    setBusy(false);

    if (!res.success) {
      setFormError(res.error || "Could not save gallery image.");
      return;
    }
    setModalOpen(false);
    if (res.warning) {
      setFeedback({ type: "warning", message: res.warning });
    } else {
      setFeedback({
        type: "success",
        message: editing ? "Gallery photo updated." : "Gallery photo added.",
      });
    }
    router.refresh();
  }

  async function handleTogglePublish(item: GalleryItem) {
    setBusy(true);
    setFeedback(null);
    const res = await saveGalleryItemAction(item.id, {
      image_url: item.image_url,
      original_image_url: item.original_image_url || "",
      image_crop: item.image_crop ?? null,
      caption: item.caption || "",
      alt_text: item.alt_text || item.caption || "",
      category: item.category,
      is_published: !item.is_published,
      display_order: item.display_order || 0,
    });
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not update status." });
      return;
    }
    setFeedback({
      type: "success",
      message: `Photo is now ${!item.is_published ? "Published" : "Draft (Hidden)"}.`,
    });
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    setFeedback(null);
    const res = await deleteGalleryItemAction(deleteTarget.id);
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not delete image." });
      return;
    }
    setFeedback({
      type: "success",
      message: `Deleted "${deleteTarget.caption || deleteTarget.category}".`,
    });
    setDeleteTarget(null);
    router.refresh();
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= initialItems.length) return;
    const reordered = [...initialItems];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setBusy(true);
    setFeedback(null);
    const res = await reorderGalleryItemsAction(reordered.map((i) => i.id));
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not reorder gallery." });
      return;
    }
    router.refresh();
  }

  async function handleQuickRecropSave(result: CropSaveResult) {
    if (!quickCropItem) return;
    setBusy(true);
    setFeedback(null);
    try {
      const ext = result.mimeType === "image/webp" ? "webp" : "jpg";
      const file = new File([result.blob], `gallery-crop-${Date.now()}.${ext}`, {
        type: result.mimeType,
      });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "gallery");
      if (quickCropItem.image_url) {
        formData.append("replaceUrls", JSON.stringify([quickCropItem.image_url]));
      }

      const uploadRes = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok) {
        setFeedback({
          type: "error",
          message: uploadJson?.error || "Failed to upload cropped gallery image.",
        });
        return;
      }

      const saveRes = await saveGalleryItemAction(quickCropItem.id, {
        image_url: uploadJson.url,
        original_image_url:
          quickCropItem.original_image_url || quickCropItem.image_url,
        image_crop: result.metadata,
        caption: quickCropItem.caption,
        alt_text: quickCropItem.alt_text || quickCropItem.caption || "",
        category: quickCropItem.category,
        is_published: quickCropItem.is_published,
        display_order: quickCropItem.display_order,
      });

      if (!saveRes.success) {
        setFeedback({
          type: "error",
          message: saveRes.error || "Failed to save updated crop.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: `Saved updated 4:3 crop for "${quickCropItem.caption || quickCropItem.category}".`,
      });
      setQuickCropItem(null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Network error while saving crop." });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveBatchCrop(result: CropSaveResult) {
    if (!activeBatchItem) return;
    const currentId = activeBatchItem.localId;
    setBusy(true);
    setFeedback(null);
    setBatchQueue((prev) =>
      prev.map((q) =>
        q.localId === currentId ? { ...q, status: "uploading", errorMessage: undefined } : q
      )
    );

    try {
      const ext = result.mimeType === "image/webp" ? "webp" : "jpg";
      const croppedFile = new File([result.blob], `gallery-${Date.now()}.${ext}`, {
        type: result.mimeType,
      });
      const formData = new FormData();
      formData.append("file", croppedFile);
      formData.append("folder", "gallery");
      if (activeBatchItem.file.size <= 5 * 1024 * 1024) {
        formData.append("originalFile", activeBatchItem.file);
      }

      const uploadRes = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok) {
        const msg = uploadJson?.error || "Failed to upload cropped gallery image.";
        setBatchQueue((prev) =>
          prev.map((q) =>
            q.localId === currentId ? { ...q, status: "error", errorMessage: msg } : q
          )
        );
        setFeedback({ type: "error", message: msg });
        return;
      }

      const saveRes = await saveGalleryItemAction(null, {
        image_url: uploadJson.url,
        original_image_url: uploadJson.originalUrl || uploadJson.url,
        image_crop: result.metadata,
        caption: activeBatchItem.caption,
        alt_text: activeBatchItem.altText || activeBatchItem.caption,
        category: activeBatchItem.category,
        is_published: true,
        display_order:
          initialItems.length +
          batchQueue.filter((q) => q.status === "saved").length +
          1,
      });

      if (!saveRes.success) {
        const msg = saveRes.error || "Could not save gallery entry.";
        setBatchQueue((prev) =>
          prev.map((q) =>
            q.localId === currentId ? { ...q, status: "error", errorMessage: msg } : q
          )
        );
        setFeedback({ type: "error", message: msg });
        return;
      }

      const updatedQueue = batchQueue.map((item) =>
        item.localId === currentId
          ? {
              ...item,
              status: "saved" as const,
              croppedUrl: uploadJson.url,
              originalUrl: uploadJson.originalUrl || uploadJson.url,
              cropMetadata: result.metadata,
            }
          : item
      );
      setBatchQueue(updatedQueue);

      const nextPending = updatedQueue.find((q) => q.status === "pending") || null;
      setActiveBatchItem(nextPending);
      setFeedback({
        type: saveRes.warning ? "warning" : "success",
        message: saveRes.warning || `Uploaded "${activeBatchItem.caption}".`,
      });
      router.refresh();
    } catch {
      const msg = "Network error while saving batch image.";
      setBatchQueue((prev) =>
        prev.map((q) =>
          q.localId === currentId ? { ...q, status: "error", errorMessage: msg } : q
        )
      );
      setFeedback({ type: "error", message: msg });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Clean Upload Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div
          role="button"
          tabIndex={0}
          onClick={() => multiInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              multiInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex flex-1 cursor-pointer items-center justify-center gap-3.5 rounded-xl border border-dashed px-5 py-4 text-center transition-colors",
            isDragging
              ? "border-[#075B6B] bg-[#E8F7F5]"
              : "border-[#0D9488]/60 bg-[#E8F7F5]/60 hover:border-[#075B6B] hover:bg-[#E8F7F5]"
          )}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#0D9488] ring-1 ring-[#E2E8F0]">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="text-left">
            <p className="text-[14px] font-semibold text-[#193442]">
              Upload Multiple Images
            </p>
            <p className="text-[12px] text-[#64748B]">
              Drag &amp; drop or click to select · JPG, PNG, WebP (up to 10 MB each)
            </p>
          </div>
        </div>

        <PrimaryButton
          onClick={openNew}
          className="h-auto min-h-[60px] rounded-xl px-5"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Single Image</span>
        </PrimaryButton>
      </div>

      <input
        ref={multiInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        onChange={handleMultiFilesSelected}
      />

      {feedback && (
        <AdminBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Multi-upload Queue */}
      {batchQueue.length > 0 && (
        <section className="space-y-4 rounded-xl border border-[#0D9488]/40 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold text-[#193442]">
                Multi-Image Upload &amp; Crop Queue
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Set caption and category, then crop (4:3) and save each image individually.
              </p>
            </div>
            <SecondaryButton
              size="sm"
              onClick={() => {
                batchQueue.forEach((item) => URL.revokeObjectURL(item.objectUrl));
                setBatchQueue([]);
                setActiveBatchItem(null);
              }}
            >
              Clear Queue
            </SecondaryButton>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {batchQueue.map((item) => (
              <div
                key={item.localId}
                className="space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F7F9FA] p-3"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#E8F7F5]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.croppedUrl || item.objectUrl}
                    alt={item.caption}
                    className="h-full w-full object-cover"
                  />
                </div>
                <input
                  value={item.caption}
                  disabled={item.status === "saved" || item.status === "uploading"}
                  onChange={(e) =>
                    setBatchQueue((prev) =>
                      prev.map((q) =>
                        q.localId === item.localId
                          ? { ...q, caption: e.target.value, altText: e.target.value }
                          : q
                      )
                    )
                  }
                  placeholder="Image caption"
                  className={`${ADMIN_INPUT_CLASS} h-9 text-[13px]`}
                />
                <select
                  value={item.category}
                  disabled={item.status === "saved" || item.status === "uploading"}
                  onChange={(e) =>
                    setBatchQueue((prev) =>
                      prev.map((q) =>
                        q.localId === item.localId
                          ? { ...q, category: e.target.value as GalleryCategory }
                          : q
                      )
                    )
                  }
                  className={`${ADMIN_SELECT_CLASS} h-9 text-[13px]`}
                >
                  <option value="Clinic">Clinic</option>
                  <option value="Equipment">Equipment</option>
                  <option value="Interior">Interior</option>
                  <option value="Treatments">Treatments</option>
                </select>
                {item.errorMessage && (
                  <p className="text-[12px] font-medium text-[#DC2626]">{item.errorMessage}</p>
                )}
                <div className="flex items-center justify-between gap-2">
                  {item.status === "saved" ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#16A34A]/25 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                      <span>Uploaded</span>
                    </span>
                  ) : item.status === "uploading" ? (
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#075B6B]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Uploading…</span>
                    </span>
                  ) : (
                    <PrimaryButton
                      size="sm"
                      onClick={() => setActiveBatchItem(item)}
                      disabled={busy}
                    >
                      <Crop className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.status === "error" ? "Retry Crop" : "Crop & Upload"}</span>
                    </PrimaryButton>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(item.objectUrl);
                      setBatchQueue((prev) => prev.filter((q) => q.localId !== item.localId));
                    }}
                    className="text-[12px] font-medium text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery 3-Column Grid */}
      {initialItems.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white">
          <EmptyState
            icon={Images}
            title="No gallery images uploaded yet"
            description="Drag and drop clinic photographs above or click Add Single Image to populate your public gallery."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {initialItems.map((item, idx) => (
            <article
              key={item.id}
              className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-colors hover:border-[#0D9488]/50"
            >
              {/* Image (4:3) with Overlay Status Pill */}
              <div className="p-3 pb-0">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#E8F7F5]">
                  <Image
                    src={item.image_url}
                    alt={item.alt_text || item.caption || item.category}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover"
                  />

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleTogglePublish(item)}
                    title={
                      item.is_published
                        ? "Published — click to set as Draft"
                        : "Draft — click to publish"
                    }
                    className={cn(
                      "absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium shadow-xs backdrop-blur-xs transition-colors disabled:opacity-60 cursor-pointer",
                      item.is_published
                        ? "border border-[#16A34A]/25 bg-emerald-50/95 text-emerald-800 hover:bg-emerald-100"
                        : "border border-[#E2E8F0] bg-white/95 text-[#64748B] hover:bg-slate-100"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        item.is_published ? "bg-[#16A34A]" : "bg-slate-400"
                      )}
                      aria-hidden="true"
                    />
                    <span>{item.is_published ? "Published" : "Draft"}</span>
                  </button>
                </div>
              </div>

              {/* Info + Compact Aligned Actions */}
              <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 pt-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E8F7F5] px-2 py-0.5 text-[11px] font-medium text-[#075B6B]">
                      <ImageIcon className="h-3 w-3 text-[#0D9488]" aria-hidden="true" />
                      <span>{item.category}</span>
                    </span>

                    <div className="inline-flex h-6 items-center overflow-hidden rounded-md border border-[#E2E8F0] bg-white">
                      <button
                        type="button"
                        disabled={busy || idx === 0}
                        onClick={() => void handleMove(idx, -1)}
                        aria-label="Move earlier"
                        title="Move up"
                        className="inline-flex h-full w-6 items-center justify-center text-[#64748B] hover:bg-[#F7F9FA] hover:text-[#193442] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <span className="h-3 w-px bg-[#E2E8F0]" aria-hidden="true" />
                      <button
                        type="button"
                        disabled={busy || idx === initialItems.length - 1}
                        onClick={() => void handleMove(idx, 1)}
                        aria-label="Move later"
                        title="Move down"
                        className="inline-flex h-full w-6 items-center justify-center text-[#64748B] hover:bg-[#F7F9FA] hover:text-[#193442] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p
                    className={cn(
                      "truncate text-[14px] font-medium",
                      item.caption ? "text-[#193442]" : "italic text-[#94A3B8]"
                    )}
                    title={item.caption || "No caption"}
                  >
                    {item.caption || "No caption"}
                  </p>
                </div>

                {/* Single-line Action Bar: Crop | Edit | Delete */}
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setQuickCropItem(item)}
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B] disabled:opacity-50 cursor-pointer"
                  >
                    <Crop className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                    <span>Crop</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => openEdit(item)}
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B] disabled:opacity-50 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.caption || item.category}`}
                    title="Delete image"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DC2626]/25 bg-white text-[#DC2626] transition-colors hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Single Add / Edit Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => (busy ? undefined : setModalOpen(false))}
        title={editing ? "Edit Gallery Image" : "Add Single Image"}
        className="w-[min(94vw,44rem)]"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <AdminBanner type="error" message={formError} />}

          <ImageUploadField
            label="Clinic Image *"
            value={imageUrl}
            originalValue={originalImageUrl}
            cropMetadata={imageCrop}
            onImageChange={({
              imageUrl: nextUrl,
              originalImageUrl: nextOrig,
              cropMetadata: nextCrop,
            }) => {
              setImageUrl(nextUrl);
              setOriginalImageUrl(nextOrig);
              setImageCrop(nextCrop);
            }}
            folder="gallery"
            defaultPreset="gallery"
            allowPresetSwitch={false}
          />

          <FormField htmlFor="gal-caption" label="Caption / Title">
            <input
              id="gal-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g., Reception and waiting lounge"
              className={ADMIN_INPUT_CLASS}
            />
          </FormField>

          <FormField htmlFor="gal-alt" label="Alt Text">
            <input
              id="gal-alt"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Describe the photograph for screen readers…"
              className={ADMIN_INPUT_CLASS}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField htmlFor="gal-cat" label="Category">
              <select
                id="gal-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className={ADMIN_SELECT_CLASS}
              >
                <option value="Clinic">Clinic</option>
                <option value="Equipment">Equipment</option>
                <option value="Interior">Interior</option>
                <option value="Treatments">Treatments</option>
              </select>
            </FormField>

            <FormField htmlFor="gal-order" label="Display Order">
              <input
                id="gal-order"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#193442]">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[#0D9488]"
            />
            <span>Published on public Gallery page</span>
          </label>

          <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <SecondaryButton disabled={busy} onClick={() => setModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={busy}>
              {busy ? "Saving…" : editing ? "Save Changes" : "Save Image"}
            </PrimaryButton>
          </div>
        </form>
      </ModalDialog>

      {/* Quick Re-Crop Existing Card Modal (Fixed 4:3) */}
      {quickCropItem && (
        <ImageCropEditorModal
          open={true}
          imageSrc={
            quickCropItem.original_image_url || quickCropItem.image_url || ""
          }
          initialPreset="gallery"
          initialMetadata={quickCropItem.image_crop || null}
          allowPresetSwitch={false}
          busy={busy}
          onCancel={() => setQuickCropItem(null)}
          onSaveCrop={handleQuickRecropSave}
        />
      )}

      {/* Batch Multi-Upload Crop Modal (Fixed 4:3) */}
      {activeBatchItem && (
        <ImageCropEditorModal
          open={true}
          imageSrc={activeBatchItem.objectUrl || ""}
          initialPreset="gallery"
          allowPresetSwitch={false}
          busy={busy}
          onCancel={() => setActiveBatchItem(null)}
          onSaveCrop={handleSaveBatchCrop}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Gallery Image?"
        description={
          deleteTarget ? (
            <>
              Are you sure you want to permanently delete{" "}
              <strong className="font-semibold text-[#193442]">
                {deleteTarget.caption || `${deleteTarget.category} photograph`}
              </strong>
              ? This removes both the database record and uploaded file from Supabase Storage.
            </>
          ) : null
        }
        confirmLabel="Delete Image"
        variant="danger"
        busy={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

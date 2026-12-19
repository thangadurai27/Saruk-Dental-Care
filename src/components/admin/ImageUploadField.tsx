"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Crop, RefreshCw, Trash2, Upload } from "lucide-react";
import type { CropSaveResult } from "@/components/admin/ImageCropEditorModal";
import { Button } from "@/components/ui/button";
import { ADMIN_INPUT_CLASS } from "@/components/admin/ui";
import { IMAGE_PRESETS } from "@/lib/image-crop";
import type { ImageCropMetadata, ImageTypePreset } from "@/types/database";

const ImageCropEditorModal = dynamic(
  () =>
    import("@/components/admin/ImageCropEditorModal").then(
      (mod) => mod.ImageCropEditorModal
    ),
  { ssr: false }
);

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_SOURCE_SIZE = 10 * 1024 * 1024; // 10 MB pre-crop source

export interface ImageFieldChangePayload {
  imageUrl: string;
  originalImageUrl: string;
  cropMetadata: ImageCropMetadata | null;
}

export function ImageUploadField({
  label,
  value,
  originalValue = "",
  cropMetadata = null,
  onChange,
  onImageChange,
  folder,
  defaultPreset,
  allowPresetSwitch = true,
}: {
  label: string;
  value: string;
  originalValue?: string;
  cropMetadata?: ImageCropMetadata | null;
  onChange?: (url: string) => void;
  onImageChange?: (payload: ImageFieldChangePayload) => void;
  folder: "doctors" | "services" | "gallery" | "blog" | "hero";
  defaultPreset?: ImageTypePreset;
  allowPresetSwitch?: boolean;
}) {
  const resolvedPreset: ImageTypePreset =
    defaultPreset ||
    (folder === "doctors"
      ? "doctor"
      : folder === "services"
        ? "service"
        : folder === "blog"
          ? "blog"
          : folder === "hero"
            ? "hero"
            : "gallery");

  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [cropModalOpen, setCropModalOpen] = React.useState(false);
  const [pendingSourceUrl, setPendingSourceUrl] = React.useState<string>("");
  const [pendingOriginalFile, setPendingOriginalFile] = React.useState<File | null>(null);
  const [showUrlInput, setShowUrlInput] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const inputId = React.useId();

  const activePreset = cropMetadata?.preset || resolvedPreset;
  const presetConfig = IMAGE_PRESETS[activePreset];

  function emitChange(payload: ImageFieldChangePayload) {
    onChange?.(payload.imageUrl);
    onImageChange?.(payload);
  }

  function revokePendingObjectUrl(url: string) {
    if (url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Invalid file type. Allowed formats: JPEG, PNG, WebP, AVIF.");
      return;
    }
    if (file.size > MAX_SOURCE_SIZE) {
      setError("Selected image exceeds 10 MB. Please choose a smaller file.");
      return;
    }

    revokePendingObjectUrl(pendingSourceUrl);
    const objectUrl = URL.createObjectURL(file);
    setPendingSourceUrl(objectUrl);
    setPendingOriginalFile(file);
    setCropModalOpen(true);
  }

  function handleOpenRecrop() {
    const sourceToEdit = originalValue || value;
    if (!sourceToEdit) return;
    setError(null);
    setPendingOriginalFile(null);
    setPendingSourceUrl(sourceToEdit);
    setCropModalOpen(true);
  }

  async function handleSaveCrop(result: CropSaveResult) {
    setError(null);
    setUploading(true);

    try {
      const ext = result.mimeType === "image/webp" ? "webp" : "jpg";
      const croppedFile = new File([result.blob], `cropped-${Date.now()}.${ext}`, {
        type: result.mimeType,
      });

      const formData = new FormData();
      formData.append("file", croppedFile);
      formData.append("folder", folder);

      const replaceUrls: string[] = [];
      if (value) replaceUrls.push(value);
      if (pendingOriginalFile) {
        if (pendingOriginalFile.size <= 5 * 1024 * 1024) {
          formData.append("originalFile", pendingOriginalFile);
          if (originalValue) replaceUrls.push(originalValue);
        }
      }

      if (replaceUrls.length > 0) {
        formData.append("replaceUrls", JSON.stringify(replaceUrls));
      }

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || "Image upload failed.");
        return;
      }

      const nextUrl = String(data?.url || "");
      const nextOriginalUrl = String(data?.originalUrl || originalValue || nextUrl);

      emitChange({
        imageUrl: nextUrl,
        originalImageUrl: nextOriginalUrl,
        cropMetadata: result.metadata,
      });

      revokePendingObjectUrl(pendingSourceUrl);
      setPendingOriginalFile(null);
      setPendingSourceUrl("");
      setCropModalOpen(false);
    } catch {
      setError("Network error while uploading cropped image.");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveImage() {
    setError(null);
    const urlsToRemove = [value, originalValue].filter(Boolean);
    emitChange({
      imageUrl: "",
      originalImageUrl: "",
      cropMetadata: null,
    });

    if (urlsToRemove.length > 0) {
      try {
        await fetch("/api/admin/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ urls: urlsToRemove }),
        });
      } catch {
        // Best-effort storage cleanup
      }
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F7F9FA] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-[13px] font-medium text-[#193442]">
          {label}{" "}
          <span className="text-[12px] font-normal text-[#0D9488]">
            ({presetConfig.aspectLabel})
          </span>
        </label>
        <button
          type="button"
          onClick={() => setShowUrlInput((s) => !s)}
          className="text-[12px] font-medium text-[#0D9488] hover:text-[#075B6B] hover:underline cursor-pointer"
        >
          {showUrlInput ? "Hide URL field" : "Paste image URL"}
        </button>
      </div>

      {value ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div
            className={`relative w-full max-w-[160px] shrink-0 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white ${presetConfig.aspectClass}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleOpenRecrop}
              disabled={uploading}
              className="h-8 rounded-lg border-[#E2E8F0] bg-white text-[12px] font-medium text-[#193442] hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B]"
            >
              <Crop className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              <span>Adjust Crop</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="mint"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="h-8 rounded-lg border-[#E2E8F0] bg-white text-[12px] font-medium text-[#075B6B] hover:bg-[#E8F7F5]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              <span>Replace</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={handleRemoveImage}
              disabled={uploading}
              className="h-8 rounded-lg bg-[#DC2626] text-[12px] font-medium text-white hover:bg-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="mint"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="h-9 min-h-9 rounded-lg border-[#0D9488]/40 bg-white px-3.5 text-[13px] font-medium text-[#075B6B] hover:bg-[#E8F7F5]"
          >
            <Upload className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            <span>Select Image &amp; Crop</span>
          </Button>
          <span className="text-[12px] text-[#64748B]">
            JPEG, PNG, WebP, or AVIF · Zoom, drag &amp; rotate cropper
          </span>
        </div>
      )}

      {showUrlInput && (
        <input
          id={inputId}
          value={value}
          onChange={(e) =>
            emitChange({
              imageUrl: e.target.value,
              originalImageUrl: originalValue || e.target.value,
              cropMetadata,
            })
          }
          placeholder="https://..."
          className={ADMIN_INPUT_CLASS}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        disabled={uploading}
        onChange={handleFileSelected}
      />

      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      {cropModalOpen && (
        <ImageCropEditorModal
          open={cropModalOpen}
          imageSrc={pendingSourceUrl}
          initialPreset={resolvedPreset}
          initialMetadata={pendingOriginalFile ? null : cropMetadata}
          allowPresetSwitch={allowPresetSwitch}
          busy={uploading}
          externalError={error}
          onCancel={() => {
            revokePendingObjectUrl(pendingSourceUrl);
            setPendingOriginalFile(null);
            setPendingSourceUrl("");
            setCropModalOpen(false);
          }}
          onSaveCrop={handleSaveCrop}
        />
      )}
    </div>
  );
}

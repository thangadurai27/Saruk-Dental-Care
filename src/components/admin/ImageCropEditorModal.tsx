"use client";

import * as React from "react";
import Cropper, { type Area } from "react-easy-crop";
import {
  Check,
  Loader2,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/dialog";
import { ADMIN_SELECT_CLASS } from "@/components/admin/ui";
import {
  IMAGE_PRESETS,
  getCroppedImageBlob,
} from "@/lib/image-crop";
import type { ImageCropMetadata, ImageTypePreset } from "@/types/database";

export interface CropSaveResult {
  blob: Blob;
  mimeType: string;
  metadata: ImageCropMetadata;
}

export function ImageCropEditorModal(props: {
  open: boolean;
  imageSrc: string;
  initialPreset: ImageTypePreset;
  initialMetadata?: ImageCropMetadata | null;
  allowPresetSwitch?: boolean;
  busy?: boolean;
  externalError?: string | null;
  onCancel: () => void;
  onSaveCrop: (result: CropSaveResult) => Promise<void> | void;
}) {
  if (!props.open || !props.imageSrc) {
    return null;
  }

  return (
    <ImageCropEditorModalInner
      key={`${props.imageSrc}-${props.initialPreset}`}
      {...props}
    />
  );
}

function ImageCropEditorModalInner({
  open,
  imageSrc,
  initialPreset,
  initialMetadata,
  allowPresetSwitch = true,
  busy = false,
  externalError = null,
  onCancel,
  onSaveCrop,
}: {
  open: boolean;
  imageSrc: string;
  initialPreset: ImageTypePreset;
  initialMetadata?: ImageCropMetadata | null;
  allowPresetSwitch?: boolean;
  busy?: boolean;
  externalError?: string | null;
  onCancel: () => void;
  onSaveCrop: (result: CropSaveResult) => Promise<void> | void;
}) {
  const [preset, setPreset] = React.useState<ImageTypePreset>(
    initialMetadata?.preset || initialPreset
  );
  const [crop, setCrop] = React.useState<{ x: number; y: number }>(
    initialMetadata?.crop || { x: 0, y: 0 }
  );
  const [zoom, setZoom] = React.useState<number>(initialMetadata?.zoom || 1);
  const [rotation, setRotation] = React.useState<number>(
    initialMetadata?.rotation || 0
  );
  const [croppedAreaPixels, setCroppedAreaPixels] = React.useState<Area | null>(
    initialMetadata?.croppedAreaPixels || null
  );
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [localBusy, setLocalBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const presetConfig = IMAGE_PRESETS[preset];

  // Debounced live final preview rendered from exact canvas crop
  React.useEffect(() => {
    if (!open || !imageSrc || !croppedAreaPixels || croppedAreaPixels.width <= 0) {
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    const timer = window.setTimeout(async () => {
      try {
        const { blob } = await getCroppedImageBlob(
          imageSrc,
          croppedAreaPixels,
          rotation,
          preset
        );
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return objectUrl;
        });
      } catch {
        // Ignore transient preview errors while dragging
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, imageSrc, croppedAreaPixels, rotation, preset]);

  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleReset() {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setError(null);
  }

  async function handleConfirmSave() {
    if (!croppedAreaPixels || croppedAreaPixels.width <= 0) {
      setError("Please wait for the image to load and adjust the crop area.");
      return;
    }
    setError(null);
    setLocalBusy(true);
    try {
      const { blob, mimeType } = await getCroppedImageBlob(
        imageSrc,
        croppedAreaPixels,
        rotation,
        preset
      );
      await onSaveCrop({
        blob,
        mimeType,
        metadata: {
          preset,
          crop,
          zoom,
          rotation,
          aspect: presetConfig.aspect,
          croppedAreaPixels: {
            x: Math.round(croppedAreaPixels.x),
            y: Math.round(croppedAreaPixels.y),
            width: Math.round(croppedAreaPixels.width),
            height: Math.round(croppedAreaPixels.height),
          },
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate cropped image. Please try another file."
      );
    } finally {
      setLocalBusy(false);
    }
  }

  const isSaving = busy || localBusy;

  return (
    <ModalDialog
      open={open}
      onClose={isSaving ? () => {} : onCancel}
      title={`Crop & Frame Image (${presetConfig.label} — ${presetConfig.aspectLabel})`}
      className="w-[min(96vw,64rem)]"
    >
      <div className="space-y-5">
        {(error || externalError) && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error || externalError}
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Interactive Cropper */}
          <div className="space-y-4 lg:col-span-8">
            <div className="relative h-[340px] sm:h-[400px] w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#193442]">
              {imageSrc && (
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={presetConfig.aspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
                  showGrid
                />
              )}
            </div>

            {/* Controls Row */}
            <div className="grid gap-4 rounded-xl border border-[#E2E8F0] bg-[#F7F9FA] p-4 sm:grid-cols-2">
              {/* Zoom Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px] font-medium text-[#193442]">
                  <span className="inline-flex items-center gap-1.5">
                    <ZoomIn className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                    Zoom
                  </span>
                  <span className="tabular-nums text-[#64748B]">{zoom.toFixed(2)}x</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                    aria-label="Zoom out"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#193442] hover:bg-[#E8F7F5] cursor-pointer"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    aria-label="Zoom level"
                    className="w-full accent-[#0D9488]"
                  />
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
                    aria-label="Zoom in"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#193442] hover:bg-[#E8F7F5] cursor-pointer"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Rotate Controls */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px] font-medium text-[#193442]">
                  <span>Rotation</span>
                  <span className="tabular-nums text-[#64748B]">{rotation}°</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                    title="Rotate left 90°"
                    aria-label="Rotate left 90 degrees"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#193442] hover:bg-[#E8F7F5] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={rotation > 180 ? rotation - 360 : rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    aria-label="Rotation angle"
                    className="w-full accent-[#0D9488]"
                  />
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    title="Rotate right 90°"
                    aria-label="Rotate right 90 degrees"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#193442] hover:bg-[#E8F7F5] cursor-pointer"
                  >
                    <RotateCw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Preset Selector + Live Public Preview */}
          <div className="flex flex-col justify-between space-y-4 lg:col-span-4">
            <div className="space-y-4">
              {allowPresetSwitch && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="crop-preset-select"
                    className="block text-[12px] font-semibold uppercase tracking-wide text-[#075B6B]"
                  >
                    Image Type &amp; Aspect Ratio
                  </label>
                  <select
                    id="crop-preset-select"
                    value={preset}
                    onChange={(e) => {
                      setPreset(e.target.value as ImageTypePreset);
                      setCrop({ x: 0, y: 0 });
                    }}
                    className={ADMIN_SELECT_CLASS}
                  >
                    {Object.values(IMAGE_PRESETS).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label} ({p.aspectLabel})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F7F9FA] p-4">
                <div className="flex items-center justify-between text-[12px] font-medium text-[#193442]">
                  <span>Final Public Preview</span>
                  <span className="text-[#0D9488]">{presetConfig.aspectLabel}</span>
                </div>
                <div
                  className={`relative mx-auto w-full max-w-[260px] overflow-hidden rounded-lg border border-[#E2E8F0] bg-white ${presetConfig.aspectClass}`}
                >
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt="Live cropped preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[12px] text-[#64748B]">
                      Generating preview…
                    </div>
                  )}
                </div>
                <p className="text-[11px] leading-snug text-[#64748B]">
                  Output: {presetConfig.targetWidth}×{presetConfig.targetHeight}px max · Saved exactly as shown above.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                disabled={isSaving}
                className="text-[#64748B] hover:bg-[#F7F9FA] hover:text-[#193442]"
              >
                Reset Crop
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isSaving}
                  className="h-10 min-h-10 rounded-lg border-[#E2E8F0] text-[13px] font-medium text-[#193442] hover:bg-[#F7F9FA]"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleConfirmSave}
                  disabled={isSaving}
                  className="h-10 min-h-10 rounded-lg bg-[#075B6B] text-[13px] font-medium text-white hover:bg-[#0D9488]"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Uploading…</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Save Crop</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}

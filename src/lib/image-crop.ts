import type { Area } from "react-easy-crop";
import type { ImageTypePreset } from "@/types/database";

export interface ImagePresetConfig {
  id: ImageTypePreset;
  label: string;
  aspectLabel: string;
  aspect: number;
  targetWidth: number;
  targetHeight: number;
  aspectClass: string;
}

export const IMAGE_PRESETS: Record<ImageTypePreset, ImagePresetConfig> = {
  doctor: {
    id: "doctor",
    label: "Doctor Profile",
    aspectLabel: "4:5 Portrait",
    aspect: 4 / 5,
    targetWidth: 800,
    targetHeight: 1000,
    aspectClass: "aspect-[4/5]",
  },
  gallery: {
    id: "gallery",
    label: "Clinic Gallery",
    aspectLabel: "4:3 Landscape",
    aspect: 4 / 3,
    targetWidth: 1200,
    targetHeight: 900,
    aspectClass: "aspect-[4/3]",
  },
  hero: {
    id: "hero",
    label: "Hero Image",
    aspectLabel: "16:9 Wide",
    aspect: 16 / 9,
    targetWidth: 1600,
    targetHeight: 900,
    aspectClass: "aspect-video",
  },
  service: {
    id: "service",
    label: "Service Image",
    aspectLabel: "4:3 Landscape",
    aspect: 4 / 3,
    targetWidth: 1200,
    targetHeight: 900,
    aspectClass: "aspect-[4/3]",
  },
  blog: {
    id: "blog",
    label: "Blog Thumbnail",
    aspectLabel: "16:9 Wide",
    aspect: 16 / 9,
    targetWidth: 1280,
    targetHeight: 720,
    aspectClass: "aspect-video",
  },
};

export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (err) => reject(err));
    if (!src.startsWith("blob:") && !src.startsWith("data:")) {
      image.crossOrigin = "anonymous";
    }
    image.src = src;
  });
}

function getRadianAngle(degreeValue: number) {
  return (degreeValue * Math.PI) / 180;
}

function rotateSize(width: number, height: number, rotation: number) {
  const rotRad = getRadianAngle(rotation);
  return {
    width:
      Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height:
      Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  };
}

/**
 * Generates an exact cropped (and rotated) image Blob from pixel crop coordinates.
 */
export async function getCroppedImageBlob(
  imageSrc: string,
  pixelCrop: Area,
  rotation: number,
  preset: ImageTypePreset
): Promise<{ blob: Blob; mimeType: string; width: number; height: number }> {
  const image = await loadHtmlImage(imageSrc);
  const rotRad = getRadianAngle(rotation);
  const { width: bBoxWidth, height: bBoxHeight } = rotateSize(
    image.naturalWidth || image.width,
    image.naturalHeight || image.height,
    rotation
  );

  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = Math.max(1, Math.round(bBoxWidth));
  tempCanvas.height = Math.max(1, Math.round(bBoxHeight));
  const tempCtx = tempCanvas.getContext("2d");
  if (!tempCtx) {
    throw new Error("Could not initialize image crop canvas.");
  }

  tempCtx.translate(bBoxWidth / 2, bBoxHeight / 2);
  tempCtx.rotate(rotRad);
  tempCtx.translate(-image.width / 2, -image.height / 2);
  tempCtx.drawImage(image, 0, 0);

  const cropX = Math.max(0, Math.round(pixelCrop.x));
  const cropY = Math.max(0, Math.round(pixelCrop.y));
  const cropW = Math.max(1, Math.round(pixelCrop.width));
  const cropH = Math.max(1, Math.round(pixelCrop.height));

  const config = IMAGE_PRESETS[preset];
  // Scale down cleanly to preset dimensions if larger; keep native resolution if smaller while preserving aspect ratio
  const scale = Math.min(1, config.targetWidth / cropW, config.targetHeight / cropH);
  const outWidth = Math.max(1, Math.round(cropW * scale));
  const outHeight = Math.max(1, Math.round(cropH * scale));

  const outCanvas = document.createElement("canvas");
  outCanvas.width = outWidth;
  outCanvas.height = outHeight;
  const outCtx = outCanvas.getContext("2d");
  if (!outCtx) {
    throw new Error("Could not initialize output image canvas.");
  }

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = "high";
  outCtx.drawImage(
    tempCanvas,
    cropX,
    cropY,
    cropW,
    cropH,
    0,
    0,
    outWidth,
    outHeight
  );

  const webpBlob = await new Promise<Blob | null>((resolve) =>
    outCanvas.toBlob((b) => resolve(b), "image/webp", 0.9)
  );
  if (webpBlob && webpBlob.type === "image/webp") {
    return { blob: webpBlob, mimeType: "image/webp", width: outWidth, height: outHeight };
  }

  const jpegBlob = await new Promise<Blob | null>((resolve) =>
    outCanvas.toBlob((b) => resolve(b), "image/jpeg", 0.92)
  );
  if (!jpegBlob) {
    throw new Error("Failed to export cropped image.");
  }
  return { blob: jpegBlob, mimeType: "image/jpeg", width: outWidth, height: outHeight };
}

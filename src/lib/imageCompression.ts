export interface CompressedImageResult {
  base64: string;
  mimeType: string;
  ext: string;
  originalSize: number;
  compressedSize: number;
}

const MAX_DIMENSION = 1200;
const TARGET_MAX_BYTES = 220 * 1024;

async function loadDrawable(
  file: File
): Promise<{ source: CanvasImageSource; width: number; height: number; cleanup?: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement for older iOS Safari or HEIC edge cases
    }
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(
        new Error(
          "Unable to decode this image in the browser. On iPhone, try selecting a JPEG/PNG or enabling Most Compatible camera format."
        )
      );
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] || "";
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Failed to read compressed image."));
    reader.readAsDataURL(blob);
  });
}

export async function compressImageForCDN(
  file: File
): Promise<CompressedImageResult> {
  const { source, width, height, cleanup } = await loadDrawable(file);

  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable.");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, targetW, targetH);

    // Prefer WebP for superior quality-to-size ratio; fallback to JPEG for iOS Safari
    const webpTest = await canvasToBlob(canvas, "image/webp", 0.78);
    const useWebp = Boolean(webpTest && webpTest.type === "image/webp");
    const mimeType = useWebp ? "image/webp" : "image/jpeg";
    const ext = useWebp ? "webp" : "jpg";

    let blob = useWebp
      ? webpTest
      : await canvasToBlob(canvas, "image/jpeg", 0.78);

    if (!blob) throw new Error("Image compression failed.");

    // Step down quality until under ~220 KB (or floor at 0.54 to preserve beadwork detail)
    for (const q of [0.65, 0.54]) {
      if (blob.size <= TARGET_MAX_BYTES) break;
      const next = await canvasToBlob(canvas, mimeType, q);
      if (next && next.type === mimeType && next.size < blob.size) {
        blob = next;
      }
    }

    // Never upload a larger file than the original if it's already web-safe
    const isWebSafeOriginal =
      file.type === "image/jpeg" ||
      file.type === "image/webp" ||
      file.type === "image/png";
    if (blob.size >= file.size && isWebSafeOriginal) {
      const originalExt =
        file.type === "image/webp"
          ? "webp"
          : file.type === "image/png"
          ? "png"
          : "jpg";
      const base64 = await blobToBase64(file);
      return {
        base64,
        mimeType: file.type,
        ext: originalExt,
        originalSize: file.size,
        compressedSize: file.size,
      };
    }

    const base64 = await blobToBase64(blob);
    return {
      base64,
      mimeType,
      ext,
      originalSize: file.size,
      compressedSize: blob.size,
    };
  } finally {
    cleanup?.();
  }
}

export async function uploadImageToGitHubCDN(
  file: File,
  authToken: string | null,
  label = "atelier"
): Promise<{ url: string; originalSize: number; compressedSize: number }> {
  const compressed = await compressImageForCDN(file);

  const safeLabel = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32) || "atelier";
  const filename = `${safeLabel}-${Date.now()}.${compressed.ext}`;

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: JSON.stringify({
      filename,
      base64: compressed.base64,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || "Upload to Atelier CDN failed.");
  }

  const data = (await res.json()) as { url: string };
  return {
    url: data.url,
    originalSize: compressed.originalSize,
    compressedSize: compressed.compressedSize,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB raw input limit

export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
}

export function validateImageFile(file: File | null | undefined): string | null {
  if (!file) return "Pilih file gambar terlebih dahulu.";
  if (!file.type.startsWith("image/")) {
    return "Format file harus berupa gambar (JPG, PNG, atau WebP).";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "Ukuran foto maksimal 15 MB agar tetap cepat diproses di ponsel.";
  }
  return null;
}

export async function compressImageClient(
  file: File,
  maxDimension: number = 840,
  quality: number = 0.78
): Promise<CompressedImageResult> {
  const error = validateImageFile(file);
  if (error) {
    throw new Error(error);
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gagal membaca file foto dari perangkat."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("File gambar rusak atau formatnya tidak didukung browser."));
    el.src = rawDataUrl;
  });

  const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { dataUrl: rawDataUrl, width, height };
  }

  ctx.fillStyle = "#FAF6F0";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  let compressed = canvas.toDataURL("image/webp", quality);
  if (!compressed.startsWith("data:image/webp")) {
    compressed = canvas.toDataURL("image/jpeg", quality);
  }

  return { dataUrl: compressed, width, height };
}

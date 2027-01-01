const MAX_DIMENSION = 1600;
const SKIP_COMPRESSION_THRESHOLD = 350 * 1024; // 350 KB
const COMPRESSION_QUALITY = 0.85;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Mengompres poster besar di sisi browser menjadi WebP/JPEG ringan
 * agar proses upload ke Cloudinary jauh lebih cepat tanpa menurunkan ketajaman.
 */
export async function compressFlyerImage(file: File): Promise<File> {
  if (file.size <= SKIP_COMPRESSION_THRESHOLD) {
    return file;
  }

  try {
    const objectUrl = URL.createObjectURL(file);

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new window.Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Gagal membaca file gambar."));
      image.src = objectUrl;
    }).finally(() => {
      URL.revokeObjectURL(objectUrl);
    });

    let { width, height } = img;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);

    const targetType = "image/webp";
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, targetType, COMPRESSION_QUALITY)
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "poster";
    return new File([blob], `${baseName}.webp`, {
      type: blob.type || targetType,
      lastModified: Date.now(),
    });
  } catch {
    // Jika kompresi browser gagal, lanjutkan dengan file asli
    return file;
  }
}

import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
    secure: true,
  });

  return cloudinary;
}

configureCloudinary();

export function extractCloudinaryError(error: unknown): {
  message: string;
  httpCode?: number;
  name?: string;
} {
  if (!error || typeof error !== "object") {
    return {
      message:
        typeof error === "string"
          ? error
          : "Terjadi kesalahan tidak diketahui pada Cloudinary.",
    };
  }

  const err = error as {
    message?: unknown;
    http_code?: unknown;
    name?: unknown;
    error?: { message?: unknown; http_code?: unknown };
  };

  const message =
    typeof err.message === "string" && err.message.trim()
      ? err.message.trim()
      : typeof err.error?.message === "string" && err.error.message.trim()
        ? err.error.message.trim()
        : "Gagal memproses gambar di Cloudinary.";

  const httpCode =
    typeof err.http_code === "number"
      ? err.http_code
      : typeof err.error?.http_code === "number"
        ? err.error.http_code
        : undefined;

  const name = typeof err.name === "string" ? err.name : undefined;

  return { message, httpCode, name };
}

export async function destroyCloudinaryFlyer(
  publicId: string | null | undefined,
  userId: string
): Promise<void> {
  if (!publicId || !isCloudinaryConfigured()) {
    return;
  }

  const userFolder = `eventify/flyers/${userId}/`;
  if (!publicId.startsWith(userFolder)) {
    return;
  }

  try {
    configureCloudinary();
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });

    if (result.result !== "ok" && result.result !== "not found") {
      console.error("CLOUDINARY DELETE RESULT:", JSON.stringify(result));
    }
  } catch (error) {
    console.error(
      "CLOUDINARY DELETE ERROR:",
      JSON.stringify(extractCloudinaryError(error))
    );
  }
}

export default cloudinary;

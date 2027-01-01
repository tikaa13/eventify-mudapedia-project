import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-user";
import {
  configureCloudinary,
  extractCloudinaryError,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// POST: Mengunggah flyer ke Cloudinary (REST signed upload agar error 403/401 terbaca lengkap)
export async function POST(request: Request) {
  try {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Konfigurasi Cloudinary belum lengkap di server (.env). Periksa CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET.",
        },
        { status: 500 }
      );
    }

    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Silakan login terlebih dahulu.",
        },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "File gambar wajib diunggah.",
        },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Format gambar harus JPG, PNG, atau WebP.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Ukuran gambar maksimal 5 MB dan tidak boleh kosong.",
        },
        { status: 400 }
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();

    const cloudinary = configureCloudinary();
    const folder = `eventify/flyers/${user.id}`;
    const timestamp = Math.floor(Date.now() / 1000);

    const signature = cloudinary.utils.api_sign_request(
      { folder, timestamp },
      apiSecret
    );

    const uploadBody = new FormData();
    uploadBody.append("file", file);
    uploadBody.append("api_key", apiKey);
    uploadBody.append("timestamp", String(timestamp));
    uploadBody.append("folder", folder);
    uploadBody.append("signature", signature);

    const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      cloudName
    )}/image/upload`;

    const cldResponse = await fetch(uploadUrl, {
      method: "POST",
      body: uploadBody,
      signal: AbortSignal.timeout(30000),
    });

    const cldErrorHeader = cldResponse.headers.get("x-cld-error");
    const rawText = await cldResponse.text();

    let payload: {
      secure_url?: string;
      public_id?: string;
      error?: { message?: string };
    } = {};

    try {
      payload = JSON.parse(rawText);
    } catch {
      payload = {};
    }

    if (!cldResponse.ok || !payload.secure_url || !payload.public_id) {
      const detail =
        payload.error?.message ||
        cldErrorHeader ||
        rawText.slice(0, 200).trim() ||
        `HTTP ${cldResponse.status}`;

      console.error(
        "CLOUDINARY UPLOAD ERROR:",
        JSON.stringify({
          status: cldResponse.status,
          cldErrorHeader,
          detail,
          cloudName,
        })
      );

      let userMessage = `Gagal mengunggah poster (${cldResponse.status}): ${detail}`;

      if (cldResponse.status === 401) {
        userMessage = `Kredensial Cloudinary tidak valid (401: ${detail}). Periksa CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET di file .env lalu restart server.`;
      } else if (cldResponse.status === 403) {
        userMessage = `Akses upload ditolak oleh Cloudinary (403: ${detail}). Periksa status akun/Cloud Name, izin API Key, atau batasan keamanan upload di dashboard Cloudinary.`;
      } else if (/stale request/i.test(detail)) {
        userMessage = `Upload ditolak Cloudinary karena waktu sistem tidak sinkron (${detail}). Pastikan tanggal & jam komputer sudah sesuai waktu aktual.`;
      }

      return NextResponse.json(
        {
          success: false,
          message: userMessage,
        },
        { status: cldResponse.status >= 400 && cldResponse.status < 600 ? 502 : 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Flyer berhasil diunggah.",
        data: {
          url: payload.secure_url,
          publicId: payload.public_id,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Upload ke Cloudinary terlalu lama (timeout 30 detik). Periksa koneksi internetmu atau coba gunakan gambar dengan ukuran lebih kecil.",
        },
        { status: 504 }
      );
    }

    const details = extractCloudinaryError(error);
    console.error("CLOUDINARY UPLOAD ERROR:", JSON.stringify(details));

    return NextResponse.json(
      {
        success: false,
        message: `Gagal mengunggah poster: ${details.message}`,
      },
      { status: 500 }
    );
  }
}

// DELETE: Menghapus flyer milik pengguna dari Cloudinary
export async function DELETE(request: Request) {
  try {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message: "Konfigurasi Cloudinary belum lengkap.",
        },
        { status: 500 }
      );
    }

    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Silakan login terlebih dahulu.",
        },
        { status: 401 }
      );
    }

    let body: { publicId?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Format permintaan tidak valid.",
        },
        { status: 400 }
      );
    }

    const publicId = body.publicId;

    if (typeof publicId !== "string" || !publicId.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Public ID flyer wajib diisi.",
        },
        { status: 400 }
      );
    }

    // Memastikan flyer berada di folder milik pengguna
    const userFolder = `eventify/flyers/${user.id}/`;

    if (!publicId.startsWith(userFolder)) {
      return NextResponse.json(
        {
          success: false,
          message: "Kamu tidak memiliki izin menghapus flyer ini.",
        },
        { status: 403 }
      );
    }

    // Mencegah penghapusan flyer yang masih digunakan kegiatan
    const existingEvent = await prisma.event.findFirst({
      where: {
        cloudinaryPublicId: publicId,
      },
      select: {
        id: true,
      },
    });

    if (existingEvent) {
      return NextResponse.json(
        {
          success: false,
          message: "Flyer masih digunakan oleh kegiatan.",
        },
        { status: 409 }
      );
    }

    const cloudinary = configureCloudinary();
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });

    if (result.result !== "ok" && result.result !== "not found") {
      return NextResponse.json(
        {
          success: false,
          message: "Flyer gagal dihapus dari Cloudinary.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Flyer berhasil dihapus.",
    });
  } catch (error) {
    console.error(
      "CLOUDINARY DELETE ERROR:",
      JSON.stringify(extractCloudinaryError(error))
    );

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat menghapus flyer.",
      },
      { status: 500 }
    );
  }
}

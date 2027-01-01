import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import { destroyCloudinaryFlyer } from "@/lib/cloudinary";
import { parseEventDateInput } from "@/lib/events";

function revalidateEventPaths(id: string) {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/events");
  revalidatePath(`/dashboard/events/${id}`);
  revalidatePath(`/dashboard/events/${id}/edit`);
  revalidatePath("/events");
  revalidatePath(`/events/${id}`);
  revalidatePath("/");
}

// GET: Mengambil detail kegiatan
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const event = await prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      return NextResponse.json(
        {
          success: false,
          message: "Kegiatan tidak ditemukan.",
        },
        { status: 404 }
      );
    }

    // Draft hanya dapat dilihat oleh pemiliknya
    if (event.status === "DRAFT") {
      const user = await getAuthenticatedUser();

      if (!user || user.id !== event.userId) {
        return NextResponse.json(
          {
            success: false,
            message: "Anda tidak memiliki akses.",
          },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: "Berhasil mengambil detail kegiatan.",
      data: event,
    });
  } catch (error) {
    console.error("GET EVENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil detail kegiatan.",
      },
      { status: 500 }
    );
  }
}

// PATCH: Memperbarui kegiatan (lengkap atau khusus status) milik pengguna
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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

    const { id } = await params;

    const existingEvent = await prisma.event.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!existingEvent) {
      return NextResponse.json(
        {
          success: false,
          message: "Kegiatan tidak ditemukan atau bukan milik Anda.",
        },
        { status: 404 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Format data permintaan tidak valid.",
        },
        { status: 400 }
      );
    }

    const bodyKeys = Object.keys(body);

    // Mendukung toggle status cepat: PATCH { status: "PUBLISHED" | "DRAFT" }
    if (bodyKeys.length === 1 && bodyKeys[0] === "status") {
      if (body.status !== "DRAFT" && body.status !== "PUBLISHED") {
        return NextResponse.json(
          {
            success: false,
            message: "Status kegiatan tidak valid.",
          },
          { status: 400 }
        );
      }

      const updatedEvent = await prisma.event.update({
        where: { id },
        data: { status: body.status },
      });

      revalidateEventPaths(id);

      return NextResponse.json({
        success: true,
        message:
          body.status === "PUBLISHED"
            ? "Kegiatan berhasil dipublikasikan."
            : "Kegiatan berhasil dikembalikan ke Draft.",
        data: updatedEvent,
      });
    }

    const {
      title,
      organizer,
      category,
      description,
      eventDate,
      location,
      status,
      flyerUrl,
      cloudinaryPublicId,
    } = body;

    // Validasi data kegiatan
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof organizer !== "string" ||
      !organizer.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof eventDate !== "string" ||
      !eventDate.trim() ||
      typeof location !== "string" ||
      !location.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Semua data kegiatan wajib diisi dengan benar.",
        },
        { status: 400 }
      );
    }

    if (status !== "DRAFT" && status !== "PUBLISHED") {
      return NextResponse.json(
        {
          success: false,
          message: "Status kegiatan tidak valid.",
        },
        { status: 400 }
      );
    }

    const parsedDate = parseEventDateInput(eventDate);

    if (!parsedDate) {
      return NextResponse.json(
        {
          success: false,
          message: "Tanggal kegiatan tidak valid.",
        },
        { status: 400 }
      );
    }

    const hasFlyerUrl = Object.prototype.hasOwnProperty.call(body, "flyerUrl");
    const hasPublicId = Object.prototype.hasOwnProperty.call(
      body,
      "cloudinaryPublicId"
    );

    if (hasFlyerUrl !== hasPublicId) {
      return NextResponse.json(
        {
          success: false,
          message: "Data flyer tidak lengkap.",
        },
        { status: 400 }
      );
    }

    let nextFlyerUrl: string | null | undefined;
    let nextPublicId: string | null | undefined;

    if (hasFlyerUrl) {
      const isRemovingFlyer =
        (flyerUrl === null || flyerUrl === "") &&
        (cloudinaryPublicId === null || cloudinaryPublicId === "");

      const normalizedUrl =
        typeof flyerUrl === "string" ? flyerUrl.trim() : "";
      const normalizedPublicId =
        typeof cloudinaryPublicId === "string"
          ? cloudinaryPublicId.trim()
          : "";

      const isValidFlyer =
        normalizedUrl.startsWith("https://res.cloudinary.com/") &&
        normalizedPublicId.startsWith(`eventify/flyers/${user.id}/`);

      if (!isRemovingFlyer && !isValidFlyer) {
        return NextResponse.json(
          {
            success: false,
            message: "Data flyer tidak valid atau bukan milik Anda.",
          },
          { status: 400 }
        );
      }

      nextFlyerUrl = isRemovingFlyer ? null : normalizedUrl;
      nextPublicId = isRemovingFlyer ? null : normalizedPublicId;
    }

    // Memperbarui data kegiatan di database
    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        title: title.trim(),
        organizer: organizer.trim(),
        category: category.trim(),
        description: description.trim(),
        eventDate: parsedDate,
        location: location.trim(),
        status,
        ...(hasFlyerUrl
          ? {
              flyerUrl: nextFlyerUrl ?? null,
              cloudinaryPublicId: nextPublicId ?? null,
            }
          : {}),
      },
    });

    // Hapus poster lama dari Cloudinary jika diganti atau dihapus
    if (
      hasFlyerUrl &&
      existingEvent.cloudinaryPublicId &&
      existingEvent.cloudinaryPublicId !== nextPublicId
    ) {
      await destroyCloudinaryFlyer(existingEvent.cloudinaryPublicId, user.id);
    }

    revalidateEventPaths(id);

    return NextResponse.json({
      success: true,
      message: "Kegiatan berhasil diperbarui.",
      data: updatedEvent,
    });
  } catch (error) {
    console.error("UPDATE EVENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat memperbarui kegiatan.",
      },
      { status: 500 }
    );
  }
}

// DELETE: Menghapus kegiatan milik pengguna
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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

    const { id } = await params;

    const event = await prisma.event.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!event) {
      return NextResponse.json(
        {
          success: false,
          message: "Kegiatan tidak ditemukan atau bukan milik Anda.",
        },
        { status: 404 }
      );
    }

    await prisma.event.delete({
      where: { id },
    });

    await destroyCloudinaryFlyer(event.cloudinaryPublicId, user.id);

    revalidateEventPaths(id);

    return NextResponse.json({
      success: true,
      message: "Kegiatan berhasil dihapus.",
    });
  } catch (error) {
    console.error("DELETE EVENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat menghapus kegiatan.",
      },
      { status: 500 }
    );
  }
}

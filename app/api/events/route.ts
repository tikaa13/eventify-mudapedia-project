import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import { isValidSlug, parseEventDateInput } from "@/lib/events";

// GET: Mengambil daftar kegiatan publik (PUBLISHED) atau milik pengguna login (?mine=true)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "true";
    const category = searchParams.get("category")?.trim();
    const statusParam = searchParams.get("status")?.trim();
    const query = searchParams.get("q")?.trim();

    if (mine) {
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

      const validStatus =
        statusParam === "DRAFT" || statusParam === "PUBLISHED"
          ? statusParam
          : undefined;

      const myEvents = await prisma.event.findMany({
        where: {
          userId: user.id,
          ...(validStatus ? { status: validStatus } : {}),
          ...(category && category !== "Semua" ? { category } : {}),
          ...(query
            ? {
                OR: [
                  { title: { contains: query, mode: "insensitive" } },
                  { organizer: { contains: query, mode: "insensitive" } },
                  { location: { contains: query, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return NextResponse.json({
        success: true,
        message: "Berhasil mengambil daftar kegiatan milikmu.",
        data: myEvents,
      });
    }

    const events = await prisma.event.findMany({
      where: {
        status: "PUBLISHED",
        ...(category && category !== "Semua" ? { category } : {}),
        ...(query
          ? {
              OR: [
                { title: { contains: query, mode: "insensitive" } },
                { organizer: { contains: query, mode: "insensitive" } },
                { location: { contains: query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: {
        eventDate: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Berhasil mengambil daftar kegiatan.",
      data: events,
    });
  } catch (error) {
    console.error("GET EVENTS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil daftar kegiatan.",
      },
      { status: 500 }
    );
  }
}

// POST: Menambahkan kegiatan baru
export async function POST(request: Request) {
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

    // Validasi status kegiatan
    const eventStatus =
      status === undefined || status === null ? "DRAFT" : status;

    if (eventStatus !== "DRAFT" && eventStatus !== "PUBLISHED") {
      return NextResponse.json(
        {
          success: false,
          message: "Status kegiatan tidak valid.",
        },
        { status: 400 }
      );
    }

    // Validasi tanggal kegiatan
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

    // Validasi pasangan URL dan Public ID flyer
    const normalizedFlyerUrl =
      typeof flyerUrl === "string" ? flyerUrl.trim() : "";
    const normalizedPublicId =
      typeof cloudinaryPublicId === "string"
        ? cloudinaryPublicId.trim()
        : "";

    const hasFlyerUrl = normalizedFlyerUrl !== "";
    const hasPublicId = normalizedPublicId !== "";

    if (
      (flyerUrl != null && !hasFlyerUrl) ||
      (cloudinaryPublicId != null && !hasPublicId) ||
      hasFlyerUrl !== hasPublicId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "URL dan ID flyer harus diisi atau dikosongkan bersama.",
        },
        { status: 400 }
      );
    }

    if (
      hasFlyerUrl &&
      !normalizedFlyerUrl.startsWith("https://res.cloudinary.com/")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "URL flyer tidak valid.",
        },
        { status: 400 }
      );
    }

    const userFolder = `eventify/flyers/${user.id}/`;

    if (hasPublicId && !normalizedPublicId.startsWith(userFolder)) {
      return NextResponse.json(
        {
          success: false,
          message: "Flyer bukan milik pengguna yang sedang login.",
        },
        { status: 403 }
      );
    }

    // Membuat slug unik
    const slugBase = isValidSlug(title);
    const slug = `${slugBase || "kegiatan"}-${Date.now()}`;

    // Menyimpan kegiatan ke database
    const event = await prisma.event.create({
      data: {
        title: title.trim(),
        slug,
        organizer: organizer.trim(),
        category: category.trim(),
        description: description.trim(),
        eventDate: parsedDate,
        location: location.trim(),
        status: eventStatus,
        flyerUrl: hasFlyerUrl ? normalizedFlyerUrl : null,
        cloudinaryPublicId: hasPublicId ? normalizedPublicId : null,
        userId: user.id,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/events");
    revalidatePath("/events");
    revalidatePath("/");

    return NextResponse.json(
      {
        success: true,
        message: "Kegiatan berhasil ditambahkan.",
        data: event,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE EVENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat menambahkan kegiatan.",
      },
      { status: 500 }
    );
  }
}

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import DashboardEventsTable from "@/components/DashboardEventsTable";

export const instant = false;

export const metadata: Metadata = {
  title: "Kelola Kegiatan",
  description: "Kelola seluruh kegiatan yang kamu buat di Eventify.",
};

interface ManageEventsPageProps {
  searchParams: Promise<{
    status?: string;
  }>;
}

export default async function ManageEventsPage({
  searchParams,
}: ManageEventsPageProps) {
  await connection();

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const { status } = await searchParams;
  const initialFilter =
    status === "PUBLISHED" || status === "DRAFT" ? status : "ALL";

  const events = await prisma.event.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const serializedEvents = events.map((event) => ({
    id: event.id,
    title: event.title,
    category: event.category,
    eventDate: event.eventDate.toISOString(),
    location: event.location,
    status: event.status,
    flyerUrl: event.flyerUrl,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Kelola Kegiatan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Satu tempat untuk menambah, mengubah status, mengedit, dan menghapus
            kegiatanmu.
          </p>
        </div>

        <Link
          href="/dashboard/events/create"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <span aria-hidden="true">+</span>
          Buat Kegiatan
        </Link>
      </div>

      <DashboardEventsTable
        events={serializedEvents}
        initialFilter={initialFilter}
      />
    </div>
  );
}

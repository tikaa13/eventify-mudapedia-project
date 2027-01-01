import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import { toDateInputValue } from "@/lib/events";
import EventForm from "@/components/EventForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit Kegiatan",
  description: "Perbarui informasi kegiatan di Eventify.",
};

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  const event = await prisma.event.findFirst({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/dashboard/events/${event.id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          ← Kembali ke Detail Kegiatan
        </Link>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Edit Kegiatan
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Perbarui informasi kegiatan agar selalu akurat.
        </p>
      </div>

      <EventForm
        mode="edit"
        initialData={{
          id: event.id,
          title: event.title,
          organizer: event.organizer,
          category: event.category,
          eventDate: toDateInputValue(event.eventDate),
          location: event.location,
          description: event.description,
          status: event.status,
          flyerUrl: event.flyerUrl,
          cloudinaryPublicId: event.cloudinaryPublicId,
        }}
      />
    </div>
  );
}

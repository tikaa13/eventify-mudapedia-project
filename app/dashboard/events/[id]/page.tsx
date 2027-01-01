import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import {
  formatEventDate,
  getCategoryLabel,
  getCategoryStyle,
  getStatusInfo,
} from "@/lib/events";
import StatusToggleButton from "@/components/StatusToggleButton";
import DeleteEventButton from "@/components/DeleteEventButton";

export const instant = false;

export const metadata: Metadata = {
  title: "Detail Kegiatan",
  description: "Lihat dan kelola detail kegiatan milikmu di Eventify.",
};

export default async function DashboardEventDetailPage({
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

  const statusInfo = getStatusInfo(event.status);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <Link
            href="/dashboard/events"
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            ← Kembali ke Kelola Kegiatan
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getCategoryStyle(
                event.category
              )}`}
            >
              {getCategoryLabel(event.category)}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusInfo.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dotClass}`} />
              {statusInfo.label}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {event.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Diselenggarakan oleh {event.organizer}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {event.status === "PUBLISHED" && (
            <Link
              href={`/events/${event.id}`}
              target="_blank"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Lihat Publik ↗
            </Link>
          )}

          <Link
            href={`/dashboard/events/${event.id}/edit`}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Edit
          </Link>

          <DeleteEventButton
            eventId={event.id}
            eventTitle={event.title}
            variant="button"
            redirectTo="/dashboard/events"
          />
        </div>
      </div>

      {/* Draft Notice */}
      {event.status === "DRAFT" && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-amber-900">
              Kegiatan ini masih berstatus Draft
            </p>
            <p className="mt-0.5 text-xs text-amber-700">
              Belum tampil di halaman publik. Klik Publikasikan agar dapat
              dilihat pengunjung.
            </p>
          </div>

          <StatusToggleButton
            eventId={event.id}
            currentStatus={event.status}
            variant="button"
          />
        </div>
      )}

      {/* Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-96">
            {event.flyerUrl ? (
              <Image
                src={event.flyerUrl}
                alt={`Poster ${event.title}`}
                fill
                unoptimized
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
            ) : (
              <p className="text-sm text-slate-400">
                Belum ada poster kegiatan
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Deskripsi</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
              {event.description}
            </p>
          </div>
        </div>

        <aside className="h-fit overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-bold text-slate-900">
              Informasi Kegiatan
            </h2>
          </div>

          <dl className="divide-y divide-slate-100 text-sm">
            <div className="px-6 py-3.5">
              <dt className="text-xs font-medium text-slate-500">Tanggal</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {formatEventDate(event.eventDate)}
              </dd>
            </div>

            <div className="px-6 py-3.5">
              <dt className="text-xs font-medium text-slate-500">Lokasi</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {event.location}
              </dd>
            </div>

            <div className="px-6 py-3.5">
              <dt className="text-xs font-medium text-slate-500">
                Penyelenggara
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {event.organizer}
              </dd>
            </div>

            <div className="px-6 py-3.5">
              <dt className="text-xs font-medium text-slate-500">Kategori</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {getCategoryLabel(event.category)}
              </dd>
            </div>
          </dl>

          {event.status === "PUBLISHED" && (
            <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-4">
              <StatusToggleButton
                eventId={event.id}
                currentStatus={event.status}
                variant="button"
              />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

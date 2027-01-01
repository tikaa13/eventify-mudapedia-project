import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import {
  formatEventDate,
  getCategoryLabel,
  getStatusInfo,
} from "@/lib/events";

export const instant = false;

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Ringkasan pengelolaan kegiatan Eventify.",
};

export default async function DashboardPage() {
  await connection();

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const events = await prisma.event.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const totalEvents = events.length;
  const publishedEvents = events.filter(
    (event) => event.status === "PUBLISHED"
  ).length;
  const draftEvents = events.filter((event) => event.status === "DRAFT").length;

  const recentEvents = events.slice(0, 5);

  const stats = [
    {
      label: "Total Kegiatan",
      value: totalEvents,
      hint: "Lihat semua kegiatan →",
      href: "/dashboard/events",
      accent: "text-slate-900",
    },
    {
      label: "Dipublikasikan",
      value: publishedEvents,
      hint: "Lihat yang sudah publik →",
      href: "/dashboard/events?status=PUBLISHED",
      accent: "text-emerald-600",
    },
    {
      label: "Draft",
      value: draftEvents,
      hint: "Lihat yang masih draft →",
      href: "/dashboard/events?status=DRAFT",
      accent: "text-amber-600",
    },
  ];

  const firstName = (user.name || "Pengguna").split(" ")[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Halo, {firstName}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Berikut ringkasan kegiatan yang kamu kelola di Eventify.
        </p>
      </div>

      {/* Stat Cards (clickable shortcuts) */}
      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <p className={`mt-2 text-3xl font-bold ${stat.accent}`}>
              {stat.value}
            </p>
            <p className="mt-2 text-xs font-medium text-slate-400 transition group-hover:text-blue-600">
              {stat.hint}
            </p>
          </Link>
        ))}
      </section>

      {/* Recent Events */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Aktivitas Terbaru
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Lima kegiatan terakhir yang kamu tambahkan.
            </p>
          </div>

          <Link
            href="/dashboard/events"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            Kelola Kegiatan →
          </Link>
        </div>

        {recentEvents.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {recentEvents.map((event) => {
              const statusInfo = getStatusInfo(event.status);
              return (
                <li
                  key={event.id}
                  className="flex flex-col justify-between gap-3 px-6 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/events/${event.id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {event.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {getCategoryLabel(event.category)} ·{" "}
                      {formatEventDate(event.eventDate, { short: true })} ·{" "}
                      {event.location}
                    </p>
                  </div>

                  <span
                    className={`w-fit shrink-0 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusInfo.badgeClass}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${statusInfo.dotClass}`}
                    />
                    {statusInfo.label}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Belum ada kegiatan
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Kamu bisa mulai menambahkan kegiatan dari halaman Kelola Kegiatan.
            </p>
            <Link
              href="/dashboard/events/create"
              className="mt-4 inline-flex text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Buat kegiatan pertama →
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

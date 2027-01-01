import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { EVENT_CATEGORIES } from "@/lib/events";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EventCard from "@/components/EventCard";

export const instant = false;

export const metadata: Metadata = {
  title: "Daftar Kegiatan",
  description: "Jelajahi berbagai kegiatan menarik bersama Eventify.",
};

interface EventsPageProps {
  searchParams: Promise<{
    category?: string;
    q?: string;
  }>;
}

async function EventsCatalog({ searchParams }: EventsPageProps) {
  await connection();
  const { category, q } = await searchParams;
  const activeCategory = category?.trim() || "Semua";
  const query = q?.trim() || "";

  const events = await prisma.event.findMany({
    where: {
      status: "PUBLISHED",
      ...(activeCategory !== "Semua" ? { category: activeCategory } : {}),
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

  const filterCategories = [
    { value: "Semua", label: "Semua" },
    ...EVENT_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
  ];

  const buildFilterHref = (cat: string) => {
    const params = new URLSearchParams();
    if (cat !== "Semua") params.set("category", cat);
    if (query) params.set("q", query);
    const qs = params.toString();
    return qs ? `/events?${qs}` : "/events";
  };

  return (
    <>
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {filterCategories.map((cat) => {
            const active = activeCategory === cat.value;
            return (
              <Link
                key={cat.value}
                href={buildFilterHref(cat.value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </div>

        <form action="/events" method="GET" className="flex gap-2">
          {activeCategory !== "Semua" && (
            <input type="hidden" name="category" value={activeCategory} />
          )}
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Cari kegiatan atau lokasi..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 md:w-64"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Cari
          </button>
        </form>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
        <span>
          Menampilkan <strong className="text-slate-800">{events.length}</strong>{" "}
          kegiatan
        </span>

        {(activeCategory !== "Semua" || query) && (
          <Link
            href="/events"
            className="font-medium text-blue-600 hover:text-blue-800"
          >
            Reset filter
          </Link>
        )}
      </div>

      {/* Results */}
      {events.length > 0 ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <h3 className="text-base font-semibold text-slate-800">
            Kegiatan Tidak Ditemukan
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
            {activeCategory !== "Semua" || query
              ? "Tidak ada kegiatan yang cocok dengan pencarian atau kategori yang dipilih."
              : "Saat ini belum ada kegiatan yang dipublikasikan."}
          </p>
        </div>
      )}
    </>
  );
}

export default function EventsPage(props: EventsPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-slate-100 bg-blue-50/70">
          <div className="mx-auto max-w-7xl px-6 py-14 text-center md:py-16">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Eksplorasi Event
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Temukan Kegiatan Menarik
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
              Jelajahi berbagai seminar, workshop, kompetisi, dan aktivitas
              komunitas terbaru bersama Eventify.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12">
          <Suspense
            fallback={
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-50"
                  />
                ))}
              </div>
            }
          >
            <EventsCatalog searchParams={props.searchParams} />
          </Suspense>
        </section>
      </main>

      <Footer />
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  formatEventDate,
  getCategoryLabel,
  getCategoryStyle,
} from "@/lib/events";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const instant = false;

export const metadata: Metadata = {
  title: "Detail Kegiatan",
  description: "Informasi lengkap kegiatan Eventify.",
};

interface EventDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

async function EventDetailContent({ params }: EventDetailPageProps) {
  await connection();
  const { id } = await params;

  const event = await prisma.event.findFirst({
    where: {
      id,
      status: "PUBLISHED",
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <>
      <section className="border-b border-slate-100 bg-blue-50/70">
        <div className="mx-auto max-w-7xl px-6 py-12 md:py-14">
          <Link
            href="/events"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            ← Kembali ke Daftar Kegiatan
          </Link>

          <div className="mt-6">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getCategoryStyle(
                event.category
              )}`}
            >
              {getCategoryLabel(event.category)}
            </span>

            <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">
              {event.title}
            </h1>

            <p className="mt-3 text-sm text-slate-600 md:text-base">
              Diselenggarakan oleh{" "}
              <strong className="font-semibold text-slate-800">
                {event.organizer}
              </strong>
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 md:h-96">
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
                Poster kegiatan belum tersedia
              </p>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Tentang Kegiatan
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600 md:text-base">
              {event.description}
            </p>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Informasi Kegiatan
          </h2>

          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Tanggal</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {formatEventDate(event.eventDate)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">Lokasi</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {event.location}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Penyelenggara
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {event.organizer}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">Kategori</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {getCategoryLabel(event.category)}
              </dd>
            </div>
          </dl>

          <Link
            href="/events"
            className="mt-6 block rounded-xl bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Lihat Kegiatan Lainnya
          </Link>
        </aside>
      </section>
    </>
  );
}

export default function EventDetailPage(props: EventDetailPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-6 py-16 text-center text-sm text-slate-500">
              Memuat detail kegiatan...
            </div>
          }
        >
          <EventDetailContent params={props.params} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EventCard from "@/components/EventCard";
import { prisma } from "@/lib/prisma";

export const instant = false;

export const metadata: Metadata = {
  title: "Eventify - Temukan Kegiatan, Bagikan Pengalaman",
  description:
    "Temukan berbagai kegiatan menarik dan kelola informasi kegiatan bersama Eventify.",
};

async function LatestEvents() {
  await connection();

  const events = await prisma.event.findMany({
    where: {
      status: "PUBLISHED",
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 3,
  });

  if (events.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
        <h3 className="text-base font-semibold text-slate-800">
          Belum Ada Kegiatan Dipublikasikan
        </h3>
        <p className="mt-1.5 text-sm text-slate-500">
          Nantikan berbagai informasi kegiatan menarik di Eventify.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/events"
          className="inline-flex items-center justify-center rounded-xl border border-blue-600 px-6 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          Lihat Semua Kegiatan →
        </Link>
      </div>
    </>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-slate-100 bg-gradient-to-b from-blue-50/80 to-white">
          <div className="mx-auto max-w-7xl px-6 py-20 text-center md:py-28">
            <span className="inline-flex rounded-full bg-blue-100/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-blue-700">
              PLATFORM INFORMASI &amp; MANAJEMEN KEGIATAN
            </span>

            <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-6xl">
              Temukan Kegiatan,
              <span className="block text-blue-600">
                Bagikan Pengalaman.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
              Jelajahi berbagai seminar, workshop, kompetisi, dan kegiatan
              komunitas terbaru, atau kelola publikasi kegiatanmu dalam satu
              tempat.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/events"
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Jelajahi Kegiatan
              </Link>

              <Link
                href="/tentang"
                className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Pelajari Lebih Lanjut
              </Link>
            </div>
          </div>
        </section>

        {/* Latest Events */}
        <section id="kegiatan" className="mx-auto max-w-7xl px-6 py-16 md:py-20">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Eksplorasi
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Kegiatan Terbaru
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              Pilihan kegiatan terbaru yang siap kamu ikuti.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-50"
                  />
                ))}
              </div>
            }
          >
            <LatestEvents />
          </Suspense>
        </section>

        {/* About Summary */}
        <section
          id="tentang"
          className="scroll-mt-20 border-t border-slate-100 bg-slate-50"
        >
          <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Tentang Eventify
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Mengapa Menggunakan Eventify?
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                Platform terpusat untuk menemukan berbagai kegiatan sekaligus
                memudahkan penyelenggara mengelola dan mempublikasikan acara.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">
                  Informasi Terpusat
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Poster, tanggal, lokasi, penyelenggara, dan deskripsi tampil
                  rapi dalam satu halaman yang mudah difilter.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">
                  Publikasi Fleksibel
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Simpan kegiatan sebagai Draft terlebih dahulu, lalu ubah ke
                  Dipublikasikan kapan saja dengan satu klik.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">
                  Cepat &amp; Aman
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Masuk praktis dengan akun Google dan kelola seluruh kegiatanmu
                  dari satu dashboard yang sederhana.
                </p>
              </div>
            </div>

            <div className="mt-9 text-center">
              <Link
                href="/tentang"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
              >
                Selengkapnya tentang Eventify →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EVENT_CATEGORIES } from "@/lib/events";

export const metadata: Metadata = {
  title: "Tentang Eventify",
  description:
    "Kenali apa itu Eventify, fitur utama, dan alur penggunaan platform informasi serta manajemen kegiatan.",
};

const FEATURES = [
  {
    title: "Eksplorasi Kegiatan Terpusat",
    description:
      "Cari dan filter seminar, workshop, kompetisi, kegiatan organisasi, hingga aksi sosial dalam satu katalog yang rapi.",
  },
  {
    title: "Manajemen Draft & Publikasi",
    description:
      "Simpan informasi kegiatan sebagai Draft untuk ditinjau terlebih dahulu, lalu publikasikan ke halaman publik cukup dengan satu klik.",
  },
  {
    title: "Poster Kegiatan Berkualitas",
    description:
      "Unggah poster atau flyer kegiatan dengan optimasi otomatis agar tetap tajam namun ringan dan cepat dimuat.",
  },
  {
    title: "Masuk Praktis dengan Google",
    description:
      "Tidak perlu membuat kata sandi baru. Autentikasi aman terhubung langsung dengan akun Google milikmu.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Jelajahi atau Masuk",
    description:
      "Pengunjung dapat langsung menjelajahi daftar kegiatan publik tanpa login. Penyelenggara cukup masuk menggunakan akun Google.",
  },
  {
    number: "02",
    title: "Buat & Lengkapi Kegiatan",
    description:
      "Tambahkan informasi lengkap mulai dari judul, penyelenggara, kategori, tanggal, lokasi, deskripsi, hingga poster kegiatan.",
  },
  {
    number: "03",
    title: "Publikasikan & Kelola",
    description:
      "Atur status Draft atau Dipublikasikan, perbarui jadwal kapan saja, atau hapus kegiatan langsung dari dashboard.",
  },
];

export default function TentangPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="border-b border-slate-100 bg-gradient-to-b from-blue-50/80 to-white">
          <div className="mx-auto max-w-4xl px-6 py-16 text-center md:py-24">
            <span className="inline-flex rounded-full bg-blue-100/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-blue-700">
              TENTANG EVENTIFY
            </span>

            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">
              Satu Platform untuk Menemukan &amp; Mengelola Kegiatan
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600">
              Eventify adalah platform informasi dan manajemen kegiatan yang
              membantu penyelenggara membagikan acara secara terstruktur, dan
              memudahkan peserta menemukan pengalaman baru tanpa informasi yang
              tersebar di banyak tempat.
            </p>
          </div>
        </section>

        {/* Untuk Siapa */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Untuk Peserta
              </p>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Temukan Informasi Secara Cepat
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Semua detail penting kegiatan—mulai dari poster, tanggal,
                lokasi, penyelenggara, hingga deskripsi lengkap—tersedia dalam
                satu halaman yang mudah dibaca dan difilter berdasarkan kategori
                atau kata kunci.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                Untuk Penyelenggara
              </p>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Kelola Publikasi Tanpa Ribet
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Buat, edit, simpan sebagai Draft, ubah status publikasi, dan
                hapus kegiatan langsung dari satu dashboard yang ringkas dan
                mudah dipahami.
              </p>
            </div>
          </div>
        </section>

        {/* Fitur Utama */}
        <section className="border-y border-slate-100 bg-slate-50">
          <div className="mx-auto max-w-7xl px-6 py-16">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Fitur Utama
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Dirancang agar Sederhana &amp; Jelas
              </h2>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-base font-bold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-slate-600">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Cara Kerja */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Alur Penggunaan
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Cara Kerja Eventify
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">
                  {step.number}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* Kategori yang Didukung */}
          <div className="mt-14 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center sm:p-8">
            <h3 className="text-base font-bold text-slate-900">
              Kategori Kegiatan di Eventify
            </h3>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {EVENT_CATEGORIES.map((category) => (
                <Link
                  key={category.value}
                  href={`/events?category=${encodeURIComponent(category.value)}`}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-80 ${category.badgeClass}`}
                >
                  {category.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-slate-100 bg-blue-600">
          <div className="mx-auto max-w-4xl px-6 py-14 text-center text-white">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Siap Menjelajah atau Membagikan Kegiatanmu?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-blue-100">
              Lihat daftar kegiatan yang tersedia atau masuk dengan Google untuk
              mulai mengelola kegiatanmu di dashboard Eventify.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/events"
                className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Jelajahi Kegiatan
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-blue-400 bg-blue-700/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Masuk dengan Google
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

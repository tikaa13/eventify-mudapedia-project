import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-7 sm:flex-row">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-blue-600"
        >
          Eventify<span className="text-slate-900">.</span>
        </Link>

        <p className="text-xs text-slate-500">
          © 2027 Eventify. Temukan Kegiatan, Bagikan Pengalaman.
        </p>
      </div>
    </footer>
  );
}

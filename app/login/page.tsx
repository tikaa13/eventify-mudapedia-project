import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { signInWithGoogle } from "@/app/actions/auth";

export const instant = false;

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke Eventify menggunakan akun Google.",
};

interface LoginPageProps {
  searchParams: Promise<{
    error?: string;
  }>;
}

async function LoginGuard({ searchParams }: LoginPageProps) {
  await connection();
  const session = await auth();

  if (session?.user?.email) {
    redirect("/dashboard");
  }

  const { error } = await searchParams;

  return (
    <>
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-xs text-red-700"
        >
          Login gagal atau dibatalkan. Silakan coba kembali.
        </div>
      )}

      <form action={signInWithGoogle}>
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:bg-slate-50"
        >
          <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              transform="translate(0 4)"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.62 5.91c4.45-4.12 7.15-10.2 7.15-17.56z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"
              transform="translate(0 4)"
            />
            <path
              fill="#34A853"
              d="M24 48c6.47 0 11.9-2.13 15.83-5.89l-7.62-5.91c-2.12 1.43-4.83 2.28-8.21 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48z"
            />
          </svg>
          Lanjutkan dengan Google
        </button>
      </form>
    </>
  );
}

export default function LoginPage(props: LoginPageProps) {
  return (
    <main className="flex min-h-screen flex-col bg-slate-50">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5">
        <Link href="/" className="text-2xl font-bold text-blue-600">
          Eventify<span className="text-slate-900">.</span>
        </Link>

        <Link
          href="/"
          className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
        >
          ← Beranda
        </Link>
      </header>

      <section className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Masuk ke Eventify
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Gunakan akun Google untuk membuat dan mengelola kegiatanmu.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
            }
          >
            <LoginGuard searchParams={props.searchParams} />
          </Suspense>

          <p className="mt-6 text-center text-xs leading-5 text-slate-500">
            Dengan masuk, kamu dapat menambah, mengedit, mempublikasikan, dan
            menghapus kegiatan melalui dashboard Eventify.
          </p>
        </div>
      </section>

      <footer className="pb-6 text-center text-xs text-slate-400">
        © 2027 Eventify. Temukan Kegiatan, Bagikan Pengalaman.
      </footer>
    </main>
  );
}

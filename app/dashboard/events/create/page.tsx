import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-user";
import EventForm from "@/components/EventForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Tambah Kegiatan",
  description: "Buat kegiatan baru di Eventify.",
};

export default async function CreateEventPage() {
  await connection();

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/events"
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          ← Kembali ke Kelola Kegiatan
        </Link>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Tambah Kegiatan
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Lengkapi formulir berikut untuk membuat kegiatan baru.
        </p>
      </div>

      <EventForm key={crypto.randomUUID()} mode="create" />
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import { formatEventDate } from "@/lib/events";
import UserAvatar from "@/components/UserAvatar";

export const instant = false;

export const metadata: Metadata = {
  title: "Profil",
  description: "Informasi akun pengguna Eventify.",
};

export default async function ProfilePage() {
  await connection();

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const [dbUser, eventCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      select: { createdAt: true },
    }),
    prisma.event.count({
      where: { userId: user.id },
    }),
  ]);

  const profileRows = [
    { label: "Nama Lengkap", value: user.name || "-" },
    { label: "Email", value: user.email || "-" },
    { label: "Metode Masuk", value: "Google OAuth" },
    {
      label: "Bergabung Sejak",
      value: dbUser ? formatEventDate(dbUser.createdAt) : "-",
    },
    { label: "Kegiatan Dibuat", value: `${eventCount} kegiatan` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Profil
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Informasi akun yang terhubung dengan Eventify.
        </p>
      </div>

      {/* Ringkasan Identitas */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col items-start gap-5 border-b border-slate-200 px-6 py-6 sm:flex-row sm:items-center">
          <UserAvatar
            src={user.image}
            name={user.name}
            size="lg"
            className="border-2 border-slate-100"
          />

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-bold text-slate-900">
              {user.name || "Pengguna Eventify"}
            </h2>
            <p className="mt-0.5 truncate text-sm text-slate-500">
              {user.email}
            </p>
            <span className="mt-2 inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              Akun Google Terverifikasi
            </span>
          </div>
        </div>

        {/* Tabel Detail Akun */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-56 px-6 py-3.5 font-semibold">Informasi</th>
                <th className="px-6 py-3.5 font-semibold">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profileRows.map((row) => (
                <tr key={row.label} className="transition hover:bg-slate-50/70">
                  <td className="px-6 py-4 font-medium text-slate-500">
                    {row.label}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-3.5 text-xs text-slate-500">
          Profil ini disinkronkan otomatis dari akun Google setiap kali kamu
          masuk ke Eventify.
        </div>
      </section>
    </div>
  );
}

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-user";
import DashboardShell from "@/components/DashboardShell";

export const instant = false;

async function DashboardAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const dbUser = await getAuthenticatedUser();

  if (!dbUser) {
    redirect("/login");
  }

  const user = {
    name: dbUser.name,
    email: dbUser.email,
    image: dbUser.image,
  };

  return <DashboardShell user={user}>{children}</DashboardShell>;
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Memuat dashboard...
        </div>
      }
    >
      <DashboardAuthLayout>{children}</DashboardAuthLayout>
    </Suspense>
  );
}

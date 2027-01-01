import { Suspense } from "react";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-user";
import NavbarClient from "./NavbarClient";

async function NavbarWithSession() {
  await connection();
  const dbUser = await getAuthenticatedUser();

  const user = dbUser
    ? {
        name: dbUser.name,
        email: dbUser.email,
        image: dbUser.image,
      }
    : null;

  return <NavbarClient user={user} />;
}

export default function Navbar() {
  return (
    <Suspense fallback={<NavbarClient user={null} />}>
      <NavbarWithSession />
    </Suspense>
  );
}

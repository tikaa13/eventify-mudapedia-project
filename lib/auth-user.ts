import { cache } from "react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export interface AuthenticatedUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
}

export const getAuthenticatedUser = cache(
  async (): Promise<AuthenticatedUser | null> => {
    const session = await auth();

    if (!session?.user?.email) {
      return null;
    }

    // PrismaAdapter (strategy: "database") sudah mengambil data user dari DB
    if (session.user.id) {
      return {
        id: session.user.id,
        name: session.user.name ?? null,
        email: session.user.email,
        image: session.user.image ?? null,
      };
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    });

    return user;
  }
);

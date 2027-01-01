
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),

  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  ],

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "database",
  },

  callbacks: {
    async signIn({ user, account, profile }) {
      // Sinkronkan foto & nama Google terbaru ke database setiap kali login
      if (account?.provider === "google" && user.email) {
        const googlePicture =
          typeof profile?.picture === "string" && profile.picture.trim()
            ? profile.picture.trim()
            : null;
        const googleName =
          typeof profile?.name === "string" && profile.name.trim()
            ? profile.name.trim()
            : null;

        if (googlePicture || googleName) {
          try {
            await prisma.user.updateMany({
              where: { email: user.email },
              data: {
                ...(googlePicture ? { image: googlePicture } : {}),
                ...(googleName ? { name: googleName } : {}),
              },
            });
          } catch (error) {
            console.error("SYNC GOOGLE PROFILE ERROR:", error);
          }
        }
      }
      return true;
    },

    session({ session, user }) {
      if (session.user && user) {
        session.user.id = user.id;
        session.user.image = session.user.image || user.image;
        session.user.name = session.user.name || user.name;
      }
      return session;
    },
  },
});

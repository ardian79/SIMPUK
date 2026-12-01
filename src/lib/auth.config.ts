import type { NextAuthConfig } from "next-auth";
import type { UserRole } from "@prisma/client";

export const authConfig = {
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.kioskId = user.kioskId ?? null;
        token.kioskName = user.kioskName ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = token.role as UserRole;
        session.user.kioskId = (token.kioskId as string | null) ?? null;
        session.user.kioskName = (token.kioskName as string | null) ?? null;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

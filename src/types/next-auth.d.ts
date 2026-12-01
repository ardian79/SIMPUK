import type { DefaultSession } from "next-auth";
import type { UserRole } from "@prisma/client";

declare module "next-auth" {
  interface User {
    id: string;
    role: UserRole;
    kioskId: string | null;
    kioskName?: string | null;
  }

  interface Session {
    user: {
      id: string;
      role: UserRole;
      kioskId: string | null;
      kioskName?: string | null;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string;
    role?: UserRole;
    kioskId?: string | null;
    kioskName?: string | null;
  }
}

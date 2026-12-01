import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const role = session?.user?.role;

  // Redirect user yang sudah login dari halaman /login
  if (pathname === "/login") {
    if (role === "ADMIN_DINAS") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    if (role === "KIOS") {
      return NextResponse.redirect(new URL("/kios", req.url));
    }
    return NextResponse.next();
  }

  // Proteksi rute Admin Dinas
  if (pathname.startsWith("/admin")) {
    if (!session) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role !== "ADMIN_DINAS") {
      return NextResponse.redirect(new URL("/kios", req.url));
    }
  }

  // Proteksi rute Pengelola Kios
  if (pathname.startsWith("/kios")) {
    if (!session) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role !== "KIOS") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/kios/:path*", "/login"],
};

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Sprout,
  LayoutDashboard,
  ShoppingCart,
  History,
  LogOut,
  Store,
} from "lucide-react";
import { cn } from "@/lib/utils";

const kiosNav = [
  { href: "/kios", label: "Dashboard", icon: LayoutDashboard },
  { href: "/kios/tebus", label: "Kasir Tebus", icon: ShoppingCart },
  { href: "/kios/riwayat", label: "Riwayat & Mutasi", icon: History },
];

export function KiosShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white no-print">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/kios"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm"
            >
              <Sprout className="h-5 w-5" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 truncate">
                <Store className="h-4 w-4 text-emerald-700 shrink-0" />
                <span className="truncate">
                  {session?.user?.kioskName ?? "Portal Pengelola Kios"}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                {session?.user?.name ?? "Petugas Kios Resmi"}
              </p>
            </div>
          </div>

          <nav
            aria-label="Navigasi Kios"
            className="hidden md:flex items-center gap-1"
          >
            {kiosNav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition",
                    active
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>

        {/* Mobile Bottom-style Top Subnav */}
        <nav
          aria-label="Navigasi Kios Mobile"
          className="grid grid-cols-3 border-t border-slate-200 bg-white md:hidden"
        >
          {kiosNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-bold",
                  active
                    ? "bg-emerald-50 text-emerald-800 border-b-2 border-emerald-700"
                    : "text-slate-600"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

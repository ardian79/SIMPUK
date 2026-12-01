"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  Sprout,
  LayoutDashboard,
  Users,
  Store,
  Tag,
  ShieldAlert,
  Megaphone,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarBadges {
  openAnomaliesCount: number;
  newReportsCount: number;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [badges, setBadges] = useState<SidebarBadges>({
    openAnomaliesCount: 0,
    newReportsCount: 0,
  });

  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.kpi) {
          setBadges({
            openAnomaliesCount: data.kpi.openAnomaliesCount ?? 0,
            newReportsCount: data.kpi.newReportsCount ?? 0,
          });
        }
      })
      .catch(() => {});
  }, [pathname]);

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, badge: 0, badgeTone: "slate" as const },
    { href: "/admin/petani", label: "Data Petani", icon: Users, badge: 0, badgeTone: "slate" as const },
    { href: "/admin/kios", label: "Kios & Stok", icon: Store, badge: 0, badgeTone: "slate" as const },
    { href: "/admin/pupuk", label: "Pupuk & HET", icon: Tag, badge: 0, badgeTone: "slate" as const },
    {
      href: "/admin/anomali",
      label: "Radar Anomali",
      icon: ShieldAlert,
      badge: badges.openAnomaliesCount,
      badgeTone: "rose" as const,
    },
    {
      href: "/admin/laporan",
      label: "Laporan Anonim",
      icon: Megaphone,
      badge: badges.newReportsCount,
      badgeTone: "amber" as const,
    },
  ];

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Navigasi Admin Dinas" className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
              active
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </span>
            {item.badge > 0 && (
              <span
                className={cn(
                  "inline-flex min-w-5 h-5 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold tabular-nums",
                  active
                    ? "bg-white text-emerald-800"
                    : item.badgeTone === "rose"
                      ? "bg-rose-600 text-white"
                      : "bg-amber-500 text-white"
                )}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <Sprout className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-extrabold text-slate-900">
              SIMPUK Admin
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Dinas Pertanian Jember
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavLinks()}</div>

        <div className="border-t border-slate-200 p-4 space-y-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">
              {session?.user?.name ?? "Admin Dinas"}
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {session?.user?.email ?? "admin@simpuk.id"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Keluar Sistem
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <span className="text-sm font-extrabold text-slate-900">
              SIMPUK Admin Dinas
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle menu admin"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="border-b border-slate-200 bg-white px-4 py-4 space-y-4 lg:hidden">
            {renderNavLinks(() => setMobileOpen(false))}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              Keluar Sistem
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

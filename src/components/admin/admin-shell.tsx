"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import {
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
import { BrandLogo } from "@/components/ui/brand-logo";
import { getShortNickname } from "@/lib/format";
import { cn } from "@/lib/utils";

interface SidebarBadges {
  openAnomaliesCount: number;
  newReportsCount: number;
}

const ADMIN_PAGE_TITLES: Record<string, string> = {
  "/admin": "Dashboard Pengawasan",
  "/admin/anomali": "Radar Deteksi Anomali",
  "/admin/laporan": "Laporan Anonim",
  "/admin/petani": "Master Petani e-RDKK",
  "/admin/kios": "Kios Resmi & Stok",
  "/admin/pupuk": "Master Pupuk & HET",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "AD";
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

  const pageTitle = ADMIN_PAGE_TITLES[pathname] ?? "Panel Admin Dinas";
  const nickname = getShortNickname(session?.user?.name, "Admin");
  const roleLabel = "Admin Dinas";

  const navGroups = [
    {
      label: "Pemantauan",
      items: [
        { href: "/admin", label: "Dashboard", icon: LayoutDashboard, badge: 0, tone: "muted" as const },
        {
          href: "/admin/anomali",
          label: "Radar Anomali",
          icon: ShieldAlert,
          badge: badges.openAnomaliesCount,
          tone: "danger" as const,
        },
        {
          href: "/admin/laporan",
          label: "Laporan Anonim",
          icon: Megaphone,
          badge: badges.newReportsCount,
          tone: "warn" as const,
        },
      ],
    },
    {
      label: "Data Induk",
      items: [
        { href: "/admin/petani", label: "Petani e-RDKK", icon: Users, badge: 0, tone: "muted" as const },
        { href: "/admin/kios", label: "Kios & Stok", icon: Store, badge: 0, tone: "muted" as const },
        { href: "/admin/pupuk", label: "Pupuk & HET", icon: Tag, badge: 0, tone: "muted" as const },
      ],
    },
  ];

  const renderSidebarLinks = (onNavigate?: () => void) => (
    <nav aria-label="Navigasi Admin Dinas" className="space-y-6">
      {navGroups.map((group) => (
        <div key={group.label}>
          <p className="px-3 mb-2 text-xs font-medium text-[#6E695E]">
            {group.label}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "btn-press flex h-10 items-center justify-between gap-2 rounded-lg px-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#EEF5F0] text-[#14532D]"
                      : "text-[#524E46] hover:bg-[#F7F5F0] hover:text-[#1A1916]"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active ? "text-[#166534]" : "text-[#6E695E]"
                      )}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span
                      className={cn(
                        "font-mono text-xs font-semibold tabular-nums",
                        item.tone === "danger"
                          ? "text-[#B91C1C]"
                          : item.tone === "warn"
                            ? "text-[#92400E]"
                            : "text-[#6E695E]"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F5F0]">
      {/* Minimalist Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#E4E0D8] bg-white no-print">
        <div className="flex h-16 items-center px-5">
          <Link href="/admin" className="rounded-lg py-1">
            <BrandLogo size="sm" subtitle="Panel Admin" />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          {renderSidebarLinks()}
        </div>

        <div className="border-t border-[#E4E0D8] p-3">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="btn-press flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-[#524E46] hover:bg-[#FDF2F2] hover:text-[#991B1B] cursor-pointer"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-[#1A1916]/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col bg-white border-r border-[#E4E0D8]">
            <div className="flex h-16 items-center justify-between border-b border-[#E4E0D8] px-4">
              <BrandLogo size="sm" subtitle="Panel Admin" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup Menu"
                className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#524E46] hover:bg-[#F7F5F0] cursor-pointer"
              >
                <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-5">
              {renderSidebarLinks(() => setMobileOpen(false))}
            </div>
            <div className="border-t border-[#E4E0D8] p-3">
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="btn-press flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-[#991B1B] hover:bg-[#FDF2F2] cursor-pointer"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                Keluar
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Floating Capsule Top Navbar (Terpisah dari Sidebar) */}
        <div className="sticky top-0 z-30 px-4 pt-4 sm:px-6 lg:px-8 no-print">
          <header className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 rounded-2xl border border-[#E4E0D8] bg-white/95 backdrop-blur-md px-4 sm:px-6 shadow-[0_2px_12px_rgba(26,25,22,0.04)]">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka Menu Admin"
                className="btn-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#1A1916] hover:bg-[#F7F5F0] lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
              <span className="text-base font-semibold tracking-[-0.015em] text-[#1A1916] truncate">
                {pageTitle}
              </span>
            </div>

            {/* Profil: Nama Panggilan + Role */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden sm:block text-right leading-tight min-w-0">
                <p className="text-sm font-semibold text-[#1A1916] truncate max-w-[180px]">
                  {nickname}
                </p>
                <p className="text-xs text-[#6E695E] truncate max-w-[180px]">
                  {roleLabel}
                </p>
              </div>
              <div
                aria-label={`Profil ${nickname} (${roleLabel})`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#166534]/20 bg-[#EEF5F0] text-xs font-semibold text-[#14532D]"
              >
                {getInitials(nickname)}
              </div>
            </div>
          </header>
        </div>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

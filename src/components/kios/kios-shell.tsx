"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  History,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utils";

const KIOS_NAV = [
  { href: "/kios", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/kios/tebus", label: "Kasir tebus", icon: ShoppingCart },
  { href: "/kios/riwayat", label: "Riwayat & mutasi", icon: History },
];

const KIOS_PAGE_TITLES: Record<string, string> = {
  "/kios": "Ringkasan Kios",
  "/kios/tebus": "Kasir Penebusan Pupuk",
  "/kios/riwayat": "Riwayat & Mutasi Stok",
};

function getInitials(name?: string | null): string {
  if (!name) return "PK";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "PK";
}

export function KiosShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageTitle = KIOS_PAGE_TITLES[pathname] ?? "Panel Kios Resmi";
  const userName = session?.user?.name ?? "Petugas Kios";
  const kioskSubtitle = session?.user?.kioskName ?? "Pengelola Kios Resmi";

  const renderSidebarLinks = (onNavigate?: () => void) => (
    <nav aria-label="Navigasi Kios" className="space-y-1">
      {KIOS_NAV.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "btn-press flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors",
              active
                ? "bg-[#EEF5F0] text-[#14532D]"
                : "text-[#524E46] hover:bg-[#F7F5F0] hover:text-[#1A1916]"
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                active ? "text-[#166534]" : "text-[#6E695E]"
              )}
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F5F0]">
      {/* Minimalist Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#E4E0D8] bg-white no-print">
        <div className="flex h-16 items-center border-b border-[#E4E0D8] px-5">
          <Link href="/kios" className="rounded-lg py-1">
            <BrandLogo size="sm" subtitle="Panel Kios" />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 mb-2 text-xs font-medium text-[#6E695E]">Menu Kios</p>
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
              <BrandLogo size="sm" subtitle="Panel Kios" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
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
        {/* Top Navbar: Judul di kiri, Profil di kanan */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E4E0D8] bg-white/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu kios"
              className="btn-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#1A1916] hover:bg-[#F7F5F0] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span className="text-base font-semibold tracking-[-0.015em] text-[#1A1916] truncate">
              {pageTitle}
            </span>
          </div>

          {/* Profil Petugas Kios di sebelah kanan */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:block text-right leading-tight min-w-0">
              <p className="text-sm font-medium text-[#1A1916] truncate max-w-[200px]">
                {userName}
              </p>
              <p className="text-xs text-[#6E695E] truncate max-w-[200px]">
                {kioskSubtitle}
              </p>
            </div>
            <div
              aria-label={`Profil ${userName}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#166534]/20 bg-[#EEF5F0] text-xs font-semibold text-[#14532D]"
            >
              {getInitials(userName)}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

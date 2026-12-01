"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { LogIn, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utils";

const SECTION_LINKS = [
  { id: "hero", label: "Beranda" },
  { id: "cek-kuota", label: "Cek Kuota" },
  { id: "het-stok", label: "HET & Stok" },
  { id: "lapor", label: "Lapor" },
  { id: "lacak", label: "Lacak Tiket" },
] as const;

export function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Track scroll position to switch transparent hero nav -> crisp solid bar
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section scroll-spy on landing page
  useEffect(() => {
    if (!isHome) return;

    const elements = SECTION_LINKS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  const handleSectionClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
      setMobileOpen(false);
      if (isHome) {
        e.preventDefault();
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          setActiveSection(sectionId);
          window.history.replaceState(null, "", sectionId === "hero" ? "/" : `/#${sectionId}`);
        }
      } else {
        e.preventDefault();
        router.push(sectionId === "hero" ? "/" : `/#${sectionId}`);
      }
    },
    [isHome, router]
  );

  const overHero = isHome && !scrolled && !mobileOpen;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-300 no-print",
        overHero
          ? "bg-transparent border-b border-white/10"
          : "bg-white/95 backdrop-blur-md border-b border-[#E4E0D8]"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/#hero"
          onClick={(e) => handleSectionClick(e, "hero")}
          className="rounded-lg py-1 focus-visible:outline-2"
        >
          <BrandLogo size="sm" inverted={overHero} />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
          {SECTION_LINKS.map((item) => {
            const active = isHome && activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={item.id === "hero" ? "/#hero" : `/#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                aria-current={active ? "location" : undefined}
                className={cn(
                  "btn-press relative inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-medium",
                  overHero
                    ? active
                      ? "bg-white/15 text-white"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                    : active
                      ? "bg-[#EEF5F0] text-[#14532D]"
                      : "text-[#524E46] hover:bg-[#EFECE4]/70 hover:text-[#1A1916]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center">
          <Link
            href="/login"
            className={cn(
              "btn-press inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-medium",
              overHero
                ? "border border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                : "bg-[#166534] text-white hover:bg-[#14532D]"
            )}
          >
            <LogIn className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Masuk
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Buka menu navigasi"
          className={cn(
            "btn-press inline-flex h-10 w-10 items-center justify-center rounded-lg md:hidden cursor-pointer",
            overHero
              ? "text-white hover:bg-white/15"
              : "text-[#1A1916] hover:bg-[#EFECE4]"
          )}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi mobile"
          className="border-t border-[#E4E0D8] bg-white px-4 py-3 space-y-1 md:hidden"
        >
          {SECTION_LINKS.map((item) => {
            const active = isHome && activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={item.id === "hero" ? "/#hero" : `/#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                className={cn(
                  "flex items-center rounded-lg px-3 py-2.5 text-sm font-medium",
                  active
                    ? "bg-[#EEF5F0] text-[#14532D]"
                    : "text-[#524E46] hover:bg-[#F7F5F0]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-[#166534] px-4 py-2.5 text-sm font-medium text-white"
          >
            <LogIn className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Masuk Petugas
          </Link>
        </nav>
      )}
    </header>
  );
}

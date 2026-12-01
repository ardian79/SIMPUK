"use client";

import { ArrowRight } from "lucide-react";
import { ImageSlot } from "@/components/ui/image-slot";

export function HeroSection() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `/#${id}`);
    }
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#132A1C]"
    >
      {/* Fullscreen Background Image Slot */}
      <div className="absolute inset-0">
        <ImageSlot
          src="/images/hero-bg.webp"
          alt="Lahan pertanian pupuk bersubsidi"
          placeholderPath="public/images/hero-bg.webp"
          variant="hero"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D1A12]/85 via-[#0D1A12]/50 to-[#0D1A12]/40"
        />
      </div>

      {/* Minimal, High-Clarity Hero Content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-20 pb-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="animate-hero-rise text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.06] tracking-[-0.03em] text-white text-balance">
            Transparansi Pupuk Bersubsidi Dalam Satu Portal
          </h1>

          <p className="animate-hero-rise-delay mt-5 max-w-[48ch] text-base sm:text-lg leading-relaxed text-white/85">
            Cek kuota e-RDKK, pantau harga HET dan stok kios resmi, hingga
            laporkan pelanggaran secara anonim.
          </p>

          <div className="animate-hero-rise-delay-2 mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTo("cek-kuota")}
              className="btn-press inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#14532D] hover:bg-[#F3F0E8] cursor-pointer"
            >
              Cek Kuota Sekarang
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo("het-stok")}
              className="btn-press inline-flex h-12 items-center rounded-lg border border-white/30 bg-white/10 px-5 text-sm font-medium text-white backdrop-blur-sm hover:bg-white/20 cursor-pointer"
            >
              Lihat Stok
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

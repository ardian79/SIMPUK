"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageSlotProps {
  src: string;
  alt: string;
  placeholderPath: string;
  placeholderLabel?: string;
  variant?: "hero" | "login" | "card";
  className?: string;
  imgClassName?: string;
}

/**
 * Slot gambar yang otomatis menampilkan file gambar dari `public/images/`
 * dan menampilkan placeholder rapi tanpa broken image jika file belum diletakkan.
 */
export function ImageSlot({
  src,
  alt,
  placeholderPath,
  placeholderLabel,
  variant = "card",
  className,
  imgClassName,
}: ImageSlotProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    if (variant === "hero" || variant === "login") {
      return (
        <div
          aria-hidden="true"
          className={cn(
            "relative h-full w-full bg-[#132A1C] overflow-hidden",
            className
          )}
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,197,94,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(15,23,18,0.85),transparent_70%)]" />
          <div className="absolute right-6 top-24 sm:right-10 sm:top-28 rounded-lg border border-white/15 bg-black/25 px-3 py-2 backdrop-blur-sm text-right">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/80">
              <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
              Slot gambar siap diisi
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-white/60">
              {placeholderPath}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#C7C1B5] bg-[#EFECE4]/70 p-6 text-center",
          className
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D6D1C6] bg-white text-[#6E695E] mb-2.5">
          <ImageIcon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <p className="text-xs font-medium text-[#524E46]">
          {placeholderLabel ?? "Slot gambar siap diisi"}
        </p>
        <p className="mt-1 font-mono text-[11px] text-[#6E695E]">
          {placeholderPath}
        </p>
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className={cn("h-full w-full object-cover", imgClassName)}
      />
    </div>
  );
}

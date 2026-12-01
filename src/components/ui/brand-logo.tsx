"use client";

import { useState } from "react";
import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  subtitle?: string;
  inverted?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { box: "h-8 w-8 rounded-lg", icon: "h-4 w-4", text: "text-[15px]" },
  md: { box: "h-9 w-9 rounded-lg", icon: "h-4.5 w-4.5", text: "text-base" },
  lg: { box: "h-10 w-10 rounded-xl", icon: "h-5 w-5", text: "text-lg" },
};

/**
 * Slot logo kustom SIMPUK.
 * Letakkan logo Anda di `public/images/logo.png` agar otomatis menggantikan ikon default.
 */
export function BrandLogo({
  size = "sm",
  showWordmark = true,
  subtitle,
  inverted = false,
  className,
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const s = sizeMap[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5 min-w-0", className)}>
      {!imgFailed ? (
        <span
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden transition-colors",
            s.box,
            inverted
              ? "bg-white/15 ring-1 ring-white/25"
              : "bg-white ring-1 ring-[#E4E0D8]"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.png"
            alt="Logo SIMPUK"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-contain p-1"
          />
        </span>
      ) : (
        <span
          className={cn(
            "flex shrink-0 items-center justify-center transition-colors",
            s.box,
            inverted
              ? "bg-white/15 text-white ring-1 ring-white/25"
              : "bg-[#166534] text-white"
          )}
        >
          <Sprout className={s.icon} strokeWidth={1.75} aria-hidden="true" />
        </span>
      )}

      {showWordmark && (
        <span className="leading-tight min-w-0">
          <span
            className={cn(
              "block font-semibold tracking-[-0.015em] truncate",
              s.text,
              inverted ? "text-white" : "text-[#1A1916]"
            )}
          >
            SIMPUK
          </span>
          {subtitle && (
            <span
              className={cn(
                "block text-[11px] truncate",
                inverted ? "text-white/75" : "text-[#6E695E]"
              )}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

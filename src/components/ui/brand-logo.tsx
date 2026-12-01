"use client";

import { useState } from "react";
import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  subtitle?: string;
  /** true = gunakan logo-putih.webp (untuk background gelap/hero), false = gunakan logo-hitam.webp */
  inverted?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { box: "h-8 w-8", icon: "h-4 w-4", text: "text-[15px]" },
  md: { box: "h-9 w-9", icon: "h-5 w-5", text: "text-base" },
  lg: { box: "h-10 w-10", icon: "h-5 w-5", text: "text-lg" },
};

export function BrandLogo({
  size = "sm",
  showWordmark = true,
  subtitle,
  inverted = false,
  className,
}: BrandLogoProps) {
  const logoSrc = inverted ? "/images/logo-putih.webp" : "/images/logo-hitam.webp";
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const s = sizeMap[size];
  const hasFailed = Boolean(failedSrcs[logoSrc]);

  return (
    <span className={cn("inline-flex items-center gap-2.5 min-w-0", className)}>
      {!hasFailed ? (
        <span className={cn("relative flex shrink-0 items-center justify-center", s.box)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt="Logo SIMPUK"
            onError={() =>
              setFailedSrcs((prev) => ({ ...prev, [logoSrc]: true }))
            }
            className="h-full w-full object-contain"
          />
        </span>
      ) : (
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-lg",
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
              "block font-semibold tracking-[-0.015em] truncate transition-colors duration-300",
              s.text,
              inverted ? "text-white" : "text-[#1A1916]"
            )}
          >
            SIMPUK
          </span>
          {subtitle && (
            <span
              className={cn(
                "block text-[11px] truncate transition-colors duration-300",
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

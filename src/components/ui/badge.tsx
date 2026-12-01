import { cn } from "@/lib/utils";

type BadgeVariant = "emerald" | "amber" | "rose" | "slate" | "blue";

const variantStyles: Record<BadgeVariant, string> = {
  emerald: "bg-[#EEF5F0] text-[#14532D] border-[#166534]/20",
  amber: "bg-[#FDF6E7] text-[#92400E] border-[#92400E]/20",
  rose: "bg-[#FDF2F2] text-[#991B1B] border-[#B91C1C]/20",
  slate: "bg-[#EFECE4] text-[#524E46] border-[#1A1916]/10",
  blue: "bg-[#EFF5FA] text-[#1E40AF] border-[#1E40AF]/20",
};

export function Badge({
  children,
  variant = "slate",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

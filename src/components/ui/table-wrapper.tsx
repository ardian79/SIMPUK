import { cn } from "@/lib/utils";

interface TableWrapperProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

export function TableWrapper({
  label,
  children,
  className,
}: TableWrapperProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={label}
      className={cn(
        "simpuk-table-wrapper rounded-xl border border-slate-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600",
        className
      )}
    >
      {children}
    </div>
  );
}

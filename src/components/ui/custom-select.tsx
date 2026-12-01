"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface CustomSelectProps {
  id?: string;
  name?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  size?: "md" | "lg";
  surface?: "white" | "warm";
  className?: string;
}

interface MenuCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  openUpward: boolean;
}

export function CustomSelect({
  id,
  name,
  ariaLabel,
  value,
  onChange,
  options,
  placeholder = "Pilih opsi",
  disabled = false,
  size = "md",
  surface = "white",
  className,
}: CustomSelectProps) {
  const generatedId = useId();
  const listboxId = `${id ?? generatedId}-listbox`;

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  const selectedIndex = useMemo(
    () => options.findIndex((opt) => opt.value === value),
    [options, value]
  );
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const estimatedHeight = Math.min(options.length * 42 + 16, 268);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    const menuWidth = Math.min(Math.max(rect.width, 196), window.innerWidth - 16);

    setCoords({
      top: openUpward ? undefined : rect.bottom + 6,
      bottom: openUpward ? window.innerHeight - rect.top + 6 : undefined,
      left: Math.max(8, Math.min(rect.left, window.innerWidth - menuWidth - 8)),
      width: menuWidth,
      openUpward,
    });
  }, [options.length]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleViewportChange = () => {
      updatePosition();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open, updatePosition]);

  const openMenu = () => {
    if (disabled) return;
    setPortalTarget(triggerRef.current?.closest("dialog") ?? document.body);
    updatePosition();
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const toggleMenu = () => {
    if (disabled) return;
    if (open) {
      setOpen(false);
    } else {
      openMenu();
    }
  };

  const commitOption = (opt: SelectOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        openMenu();
      } else {
        setHighlightedIndex((prev) =>
          options.length === 0 ? -1 : (prev + 1) % options.length
        );
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        openMenu();
      } else {
        setHighlightedIndex((prev) =>
          options.length === 0
            ? -1
            : (prev - 1 + options.length) % options.length
        );
      }
      return;
    }

    if (e.key === "Home" && open) {
      e.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (e.key === "End" && open) {
      e.preventDefault();
      setHighlightedIndex(options.length - 1);
      return;
    }

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) {
        openMenu();
      } else if (highlightedIndex >= 0 && options[highlightedIndex]) {
        commitOption(options[highlightedIndex]);
      }
      return;
    }

    if (e.key === "Tab" && open) {
      setOpen(false);
    }
  };

  return (
    <div className={cn("relative", className)}>
      {name && <input type="hidden" name={name} value={value} />}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        disabled={disabled}
        onClick={toggleMenu}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-lg border pl-3.5 pr-4 text-left text-sm transition-all cursor-pointer",
          "focus:outline-none disabled:cursor-not-allowed disabled:opacity-60",
          size === "lg" ? "h-12" : "h-11",
          surface === "warm" ? "bg-[#FBFBF9]" : "bg-white",
          open
            ? "border-[#166534] bg-white ring-2 ring-[#166534]/15"
            : "border-[#D6D1C6] hover:border-[#A8A29E] focus:border-[#166534] focus:bg-white focus:ring-2 focus:ring-[#166534]/15"
        )}
      >
        <span
          className={cn(
            "truncate",
            selectedOption ? "text-[#1A1916]" : "text-[#8A8478]"
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 transition-transform duration-200",
            open ? "rotate-180 text-[#166534]" : "text-[#6E695E]"
          )}
          strokeWidth={1.85}
          aria-hidden="true"
        />
      </button>

      {open &&
        coords &&
        portalTarget &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: "fixed",
              top: coords.top,
              bottom: coords.bottom,
              left: coords.left,
              minWidth: Math.max(coords.width, 196),
              maxWidth: "calc(100vw - 16px)",
            }}
            className="z-[9999] max-h-64 overflow-y-auto rounded-xl border border-[#E4E0D8] bg-white p-1.5 shadow-[0_12px_32px_rgba(26,25,22,0.12)] animate-dropdown-in"
          >
            {options.length === 0 ? (
              <div className="px-3 py-2.5 text-xs text-[#6E695E]">
                Tidak ada pilihan tersedia.
              </div>
            ) : (
              options.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => commitOption(opt)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors cursor-pointer",
                      "disabled:cursor-not-allowed disabled:opacity-50",
                      isSelected
                        ? "bg-[#EEF5F0] font-medium text-[#14532D]"
                        : isHighlighted
                          ? "bg-[#F7F5F0] text-[#1A1916]"
                          : "text-[#1A1916] hover:bg-[#F7F5F0]"
                    )}
                  >
                    <span className="leading-snug">{opt.label}</span>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-[#166534]"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>,
          portalTarget
        )}
    </div>
  );
}

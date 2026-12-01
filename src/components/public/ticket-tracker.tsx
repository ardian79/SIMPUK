"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Search,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  MapPin,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";
import {
  formatDateTimeWIB,
  REPORT_CATEGORY_LABELS,
  REPORT_STATUS_LABELS,
} from "@/lib/format";

interface TrackedReport {
  ticketCode: string;
  status: "DITERIMA" | "VERIFIKASI_LAPANGAN" | "SELESAI" | "DITOLAK";
  category: string;
  locationDetail: string;
  description: string;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
  kiosk: {
    name: string;
    village: string;
    district: string;
  } | null;
}

const TIMELINE_STEPS = [
  { key: "DITERIMA", label: "Laporan diterima" },
  { key: "VERIFIKASI_LAPANGAN", label: "Verifikasi lapangan" },
  { key: "SELESAI", label: "Selesai ditindaklanjuti" },
];

export function TicketTracker({
  initialTicket,
  standalone = false,
}: {
  initialTicket?: string;
  standalone?: boolean;
}) {
  const [ticket, setTicket] = useState(initialTicket ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<TrackedReport | null>(null);

  const searchTicket = useCallback(async (code: string) => {
    const normalized = code.trim().toUpperCase();
    setError(null);
    if (!normalized) {
      setReport(null);
      setError("Masukkan kode tiket laporan terlebih dahulu.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/public/reports/${encodeURIComponent(normalized)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) {
        setReport(null);
        setError(
          data.error ??
            "Kode tiket tidak ditemukan. Pastikan kode yang Anda masukkan sudah benar."
        );
      } else {
        setReport(data.report);
      }
    } catch {
      setError("Terjadi gangguan jaringan saat melacak tiket.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialTicket) return;
    const timer = setTimeout(() => {
      setTicket(initialTicket);
      void searchTicket(initialTicket);
    }, 0);
    return () => clearTimeout(timer);
  }, [initialTicket, searchTicket]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchTicket(ticket);
  };

  const currentStepIndex = report
    ? report.status === "DITERIMA"
      ? 0
      : report.status === "VERIFIKASI_LAPANGAN"
        ? 1
        : 2
    : -1;

  return (
    <section
      id="lacak"
      className={`scroll-mt-16 bg-[#F3F0E8]/75 ${
        standalone ? "pt-28 pb-20" : "py-20 sm:py-24"
      }`}
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#1A1916]">
              Lacak Status Tiket Laporan
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#524E46]">
              Masukkan kode tiket Anda untuk memantau perkembangan verifikasi
              lapangan dan catatan resmi dari Dinas Pertanian.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={70}>
          <div className="rounded-xl border border-[#E4E0D8] bg-white p-6 card-lift">
            <search>
              <form onSubmit={handleSubmit} className="space-y-3">
                <label
                  htmlFor="ticket-code-input"
                  className="block text-sm font-medium text-[#1A1916]"
                >
                  Kode Tiket Laporan
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E695E]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <input
                      id="ticket-code-input"
                      name="ticket"
                      type="text"
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      enterKeyHint="search"
                      value={ticket}
                      onChange={(e) => setTicket(e.target.value)}
                      placeholder="SMPK-2026-0001"
                      className="h-12 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] pl-10 pr-4 font-mono text-sm uppercase text-[#1A1916] placeholder:text-[#8A8478] focus:border-[#166534] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-press inline-flex h-12 shrink-0 items-center justify-center rounded-lg bg-[#166534] px-6 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? "Mencari..." : "Lacak Tiket"}
                  </button>
                </div>
              </form>
            </search>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-4 text-sm text-[#991B1B]"
              >
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            {report && (
              <div
                aria-live="polite"
                className="mt-6 space-y-6 border-t border-[#E4E0D8] pt-6 animate-hero-rise"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#6E695E]">Kode tiket</p>
                    <h3 className="font-mono text-xl font-semibold text-[#1A1916]">
                      {report.ticketCode}
                    </h3>
                  </div>
                  <Badge
                    variant={
                      report.status === "SELESAI"
                        ? "emerald"
                        : report.status === "VERIFIKASI_LAPANGAN"
                          ? "amber"
                          : report.status === "DITOLAK"
                            ? "rose"
                            : "blue"
                    }
                  >
                    {REPORT_STATUS_LABELS[report.status] ?? report.status}
                  </Badge>
                </div>

                {/* Timeline Status */}
                <div className="rounded-xl border border-[#E4E0D8] bg-[#F7F5F0] p-4">
                  <p className="text-xs font-medium text-[#524E46] mb-3">
                    Progres penanganan
                  </p>
                  <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const isRejected = report.status === "DITOLAK" && idx === 2;
                      const isCompleted = !isRejected && idx <= currentStepIndex;
                      const label = isRejected ? "Laporan ditolak" : step.label;

                      return (
                        <li
                          key={step.key}
                          className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-xs font-medium ${
                            isRejected
                              ? "border-[#B91C1C]/25 bg-[#FDF2F2] text-[#991B1B]"
                              : isCompleted
                                ? "border-[#166534]/25 bg-[#EEF5F0] text-[#14532D]"
                                : "border-[#E4E0D8] bg-white text-[#6E695E]"
                          }`}
                        >
                          {isRejected ? (
                            <XCircle className="h-4 w-4 shrink-0 text-[#B91C1C]" strokeWidth={1.75} aria-hidden="true" />
                          ) : isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#166534]" strokeWidth={1.75} aria-hidden="true" />
                          ) : (
                            <Clock className="h-4 w-4 shrink-0 text-[#9C968B]" strokeWidth={1.5} aria-hidden="true" />
                          )}
                          <span>{label}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Detail Laporan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-xl border border-[#E4E0D8] bg-[#E4E0D8] overflow-hidden text-sm">
                  <div className="bg-white p-4">
                    <p className="text-xs text-[#6E695E]">Kategori pelanggaran</p>
                    <p className="mt-1 font-medium text-[#1A1916]">
                      {REPORT_CATEGORY_LABELS[report.category] ?? report.category}
                    </p>
                  </div>
                  <div className="bg-white p-4">
                    <p className="text-xs text-[#6E695E]">Lokasi kejadian</p>
                    <p className="mt-1 flex items-center gap-1.5 font-medium text-[#1A1916]">
                      <MapPin className="h-4 w-4 text-[#166534] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      {report.locationDetail}
                    </p>
                    {report.kiosk && (
                      <p className="mt-0.5 text-xs text-[#6E695E]">
                        Kios terkait: {report.kiosk.name}
                      </p>
                    )}
                  </div>
                  <div className="bg-white p-4">
                    <p className="text-xs text-[#6E695E]">Tanggal dilaporkan</p>
                    <p className="mt-1 font-medium text-[#1A1916]">
                      {formatDateTimeWIB(report.createdAt)}
                    </p>
                  </div>
                  <div className="bg-white p-4">
                    <p className="text-xs text-[#6E695E]">Pembaruan terakhir</p>
                    <p className="mt-1 font-medium text-[#1A1916]">
                      {formatDateTimeWIB(report.updatedAt)}
                    </p>
                  </div>
                </div>

                {/* Catatan Admin Dinas */}
                <div className="rounded-xl border border-[#166534]/20 bg-[#EEF5F0]/60 p-5">
                  <p className="text-xs font-semibold text-[#14532D] mb-1.5">
                    Catatan resmi Dinas Pertanian
                  </p>
                  <p className="text-sm text-[#1A1916] leading-relaxed">
                    {report.adminNote
                      ? report.adminNote
                      : "Laporan Anda telah diterima dan sedang menunggu peninjauan tim pengawas Dinas Pertanian."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

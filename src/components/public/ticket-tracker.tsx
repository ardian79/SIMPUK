"use client";

import { useEffect, useState, useCallback } from "react";
import {
  FileSearch,
  Search,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  MapPin,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  { key: "DITERIMA", label: "Laporan Diterima" },
  { key: "VERIFIKASI_LAPANGAN", label: "Verifikasi Lapangan" },
  { key: "SELESAI", label: "Selesai Ditindaklanjuti" },
];

export function TicketTracker({ initialTicket }: { initialTicket?: string }) {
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
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 mb-3">
          <FileSearch className="h-3.5 w-3.5" />
          Transparansi Tindak Lanjut Laporan
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Lacak Status Tiket Laporan
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Masukkan kode tiket unik Anda (contoh: <code className="font-mono">SMPK-2026-0001</code>) untuk melihat perkembangan verifikasi lapangan oleh Dinas Pertanian.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <search>
          <form onSubmit={handleSubmit} className="space-y-3">
            <label
              htmlFor="ticket-code-input"
              className="block text-sm font-semibold text-slate-800"
            >
              Kode Tiket Laporan
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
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
                  placeholder="SMPK-2026-XXXX"
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 font-mono uppercase tracking-wider text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                {loading ? "Mencari..." : "Lacak Tiket"}
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Coba tiket simulasi:</span>
              <button
                type="button"
                onClick={() => {
                  setTicket("SMPK-2026-0001");
                  searchTicket("SMPK-2026-0001");
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                SMPK-2026-0001
              </button>
            </div>
          </form>
        </search>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {report && (
          <div aria-live="polite" className="mt-6 space-y-6 border-t border-slate-200 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Kode Tiket
                </p>
                <h2 className="font-mono text-xl font-extrabold text-slate-900">
                  {report.ticketCode}
                </h2>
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
                className="px-3 py-1 text-xs"
              >
                {REPORT_STATUS_LABELS[report.status] ?? report.status}
              </Badge>
            </div>

            {/* Timeline Status */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
                Progres Penanganan
              </p>
              <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {TIMELINE_STEPS.map((step, idx) => {
                  const isRejected = report.status === "DITOLAK" && idx === 2;
                  const isCompleted = !isRejected && idx <= currentStepIndex;
                  const label = isRejected ? "Laporan Ditolak" : step.label;

                  return (
                    <li
                      key={step.key}
                      className={`flex items-center gap-3 rounded-xl border p-3.5 ${
                        isRejected
                          ? "border-rose-200 bg-rose-50 text-rose-800"
                          : isCompleted
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                            : "border-slate-200 bg-white text-slate-400"
                      }`}
                    >
                      {isRejected ? (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      ) : isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <Clock className="h-5 w-5 shrink-0 text-slate-300" />
                      )}
                      <span className="text-xs font-bold">{label}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Detail Laporan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">Kategori</p>
                <p className="mt-1 font-bold text-slate-900">
                  {REPORT_CATEGORY_LABELS[report.category] ?? report.category}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  Lokasi Kejadian
                </p>
                <p className="mt-1 flex items-center gap-1.5 font-bold text-slate-900">
                  <MapPin className="h-4 w-4 text-emerald-700 shrink-0" />
                  {report.locationDetail}
                </p>
                {report.kiosk && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    Kios terkait: {report.kiosk.name}
                  </p>
                )}
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  Tanggal Dilaporkan
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {formatDateTimeWIB(report.createdAt)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  Pembaruan Terakhir
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {formatDateTimeWIB(report.updatedAt)}
                </p>
              </div>
            </div>

            {/* Catatan Admin Dinas */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-900 mb-2">
                <MessageSquare className="h-4 w-4 text-emerald-700" />
                Catatan Resmi Dinas Pertanian
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">
                {report.adminNote
                  ? report.adminNote
                  : "Laporan Anda telah diterima dan sedang menunggu peninjauan oleh tim pengawas Dinas Pertanian."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DistributionChart,
  StockCompositionChart,
  type DistributionRow,
} from "@/components/admin/distribution-chart";
import {
  ANOMALY_RULE_LABELS,
  ANOMALY_STATUS_LABELS,
  formatDateTimeWIB,
  formatKg,
  REPORT_CATEGORY_LABELS,
  REPORT_STATUS_LABELS,
} from "@/lib/format";

interface AdminStatsResponse {
  kpi: {
    totalFarmers: number;
    totalDistributedSacks: number;
    openAnomaliesCount: number;
    newReportsCount: number;
  };
  distributionByFertilizer: DistributionRow[];
  distributionByKiosk: DistributionRow[];
  recentAnomalies: Array<{
    id: string;
    ruleType: string;
    severity: "YELLOW" | "RED";
    status: string;
    message: string;
    createdAt: string;
    kiosk: { name: string; village: string };
    redemption: {
      receiptCode: string;
      qty: number;
      farmer: { fullName: string };
      fertilizer: { code: string; name: string };
    };
  }>;
  recentReports: Array<{
    id: string;
    ticketCode: string;
    category: string;
    status: string;
    locationDetail: string;
    createdAt: string;
    kiosk: { name: string } | null;
  }>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (res.ok) {
        setStats(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadStats();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#1A1916]">
            Pengawasan Distribusi Pupuk
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Ringkasan penyaluran e-RDKK, radar anomali otomatis, dan laporan anonim seluruh wilayah.
          </p>
        </div>

        <button
          type="button"
          onClick={loadStats}
          className="btn-press inline-flex h-9 items-center gap-1.5 self-start rounded-lg border border-[#D6D1C6] bg-white px-3 text-xs font-medium text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            strokeWidth={1.5}
            aria-hidden="true"
          />
          Muat Ulang
        </button>
      </div>

      {/* 4 KPI Ledger Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E4E0D8] rounded-xl border border-[#E4E0D8] bg-white overflow-hidden">
        <div className="p-5">
          <span className="text-xs font-medium text-[#6E695E]">
            Total Petani e-RDKK
          </span>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#1A1916]">
            {loading ? "—" : stats?.kpi.totalFarmers ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#6E695E]">Penerima terdaftar aktif</p>
        </div>

        <div className="p-5">
          <span className="text-xs font-medium text-[#6E695E]">
            Pupuk Tersalurkan
          </span>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#166534]">
            {loading ? "—" : formatKg(stats?.kpi.totalDistributedSacks ?? 0)}
          </p>
          <p className="mt-1 text-xs text-[#6E695E]">Terverifikasi foto &amp; HET</p>
        </div>

        <Link
          href="/admin/anomali"
          className="block p-5 hover:bg-[#F7F5F0]/70 transition-colors"
        >
          <span className="text-xs font-medium text-[#6E695E]">
            Anomali Aktif
          </span>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#B91C1C]">
            {loading ? "—" : stats?.kpi.openAnomaliesCount ?? 0}
          </p>
          <p className="mt-1 text-xs font-medium text-[#991B1B]">
            Tinjau Radar Anomali &rarr;
          </p>
        </Link>

        <Link
          href="/admin/laporan"
          className="block p-5 hover:bg-[#F7F5F0]/70 transition-colors"
        >
          <span className="text-xs font-medium text-[#6E695E]">
            Laporan Anonim Baru
          </span>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#92400E]">
            {loading ? "—" : stats?.kpi.newReportsCount ?? 0}
          </p>
          <p className="mt-1 text-xs font-medium text-[#92400E]">
            Buka Tiket Masuk &rarr;
          </p>
        </Link>
      </div>

      {/* Grafik Variatif: Bar Chart (7 col) + Donut Chart (5 col) */}
      {stats && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          <div className="xl:col-span-7 h-full">
            <DistributionChart
              byFertilizer={stats.distributionByFertilizer}
              byKiosk={stats.distributionByKiosk}
            />
          </div>
          <div className="xl:col-span-5 h-full">
            <StockCompositionChart
              byFertilizer={stats.distributionByFertilizer}
              byKiosk={stats.distributionByKiosk}
            />
          </div>
        </div>
      )}

      {/* 2 Daftar Ringkasan Cepat */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[#E4E0D8] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E4E0D8] bg-[#F3F0E8] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#1A1916]">
              5 Anomali Terbaru
            </h2>
            <Link
              href="/admin/anomali"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#166534] hover:underline underline-offset-4"
            >
              Lihat Semua
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-[#E4E0D8]">
            {loading ? (
              <p className="text-sm text-[#6E695E] p-5">Memuat data anomali...</p>
            ) : !stats || stats.recentAnomalies.length === 0 ? (
              <p className="text-sm text-[#6E695E] p-5">
                Belum ada peringatan anomali tercatat.
              </p>
            ) : (
              stats.recentAnomalies.map((a) => (
                <div key={a.id} className="p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={a.severity === "RED" ? "rose" : "amber"}>
                        {a.severity}
                      </Badge>
                      <span className="text-xs font-semibold text-[#1A1916]">
                        {ANOMALY_RULE_LABELS[a.ruleType] ?? a.ruleType}
                      </span>
                    </div>
                    <Badge variant="slate">
                      {ANOMALY_STATUS_LABELS[a.status] ?? a.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#524E46] leading-relaxed">
                    {a.message}
                  </p>
                  <p className="font-mono text-[11px] text-[#6E695E]">
                    {a.kiosk.name} · {a.redemption.receiptCode} ·{" "}
                    {formatDateTimeWIB(a.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[#E4E0D8] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E4E0D8] bg-[#F3F0E8] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#1A1916]">
              5 Laporan Anonim Terbaru
            </h2>
            <Link
              href="/admin/laporan"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#166534] hover:underline underline-offset-4"
            >
              Lihat Semua
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-[#E4E0D8]">
            {loading ? (
              <p className="text-sm text-[#6E695E] p-5">Memuat laporan anonim...</p>
            ) : !stats || stats.recentReports.length === 0 ? (
              <p className="text-sm text-[#6E695E] p-5">
                Belum ada laporan anonim masuk.
              </p>
            ) : (
              stats.recentReports.map((r) => (
                <div key={r.id} className="p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1A1916]">
                      {r.ticketCode}
                    </span>
                    <Badge
                      variant={
                        r.status === "SELESAI"
                          ? "emerald"
                          : r.status === "VERIFIKASI_LAPANGAN"
                            ? "amber"
                            : r.status === "DITOLAK"
                              ? "rose"
                              : "blue"
                      }
                    >
                      {REPORT_STATUS_LABELS[r.status] ?? r.status}
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-[#1A1916]">
                    {REPORT_CATEGORY_LABELS[r.category] ?? r.category} —{" "}
                    {r.locationDetail}
                  </p>
                  <p className="text-[11px] text-[#6E695E]">
                    {r.kiosk ? `Kios: ${r.kiosk.name}` : "Oknum Luar Kios"} ·{" "}
                    {formatDateTimeWIB(r.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  PackageCheck,
  ShieldAlert,
  Megaphone,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DistributionChart,
  type DistributionRow,
} from "@/components/admin/distribution-chart";
import {
  ACTIVE_SEASON,
  ANOMALY_RULE_LABELS,
  ANOMALY_STATUS_LABELS,
  formatDateTimeWIB,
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
            Musim Tanam Aktif: {ACTIVE_SEASON}
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900">
            Dashboard Pengawasan Dinas Pertanian
          </h1>
          <p className="text-sm text-slate-500">
            Pemantauan distribusi pupuk bersubsidi, radar anomali, dan laporan
            whistleblowing — Pilot Project Desa Silo, Jember.
          </p>
        </div>

        <button
          type="button"
          onClick={loadStats}
          className="inline-flex h-10 items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Muat Ulang
        </button>
      </div>

      {/* 4 Kartu KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Petani e-RDKK
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-slate-900">
            {loading ? "—" : stats?.kpi.totalFarmers ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">Terdaftar musim {ACTIVE_SEASON}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pupuk Tersalurkan
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <PackageCheck className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-emerald-700">
            {loading ? "—" : `${stats?.kpi.totalDistributedSacks ?? 0} sak`}
          </p>
          <p className="mt-1 text-xs text-slate-500">Terverifikasi bukti foto &amp; HET</p>
        </div>

        <Link
          href="/admin/anomali"
          className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-sm transition hover:bg-rose-50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-800">
              Anomali Aktif (OPEN)
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <ShieldAlert className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-rose-700">
            {loading ? "—" : stats?.kpi.openAnomaliesCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-rose-700 font-medium">
            Perlu verifikasi pengawas &rarr;
          </p>
        </Link>

        <Link
          href="/admin/laporan"
          className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-sm transition hover:bg-amber-50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-900">
              Laporan Anonim Baru
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <Megaphone className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-amber-700">
            {loading ? "—" : stats?.kpi.newReportsCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-amber-800 font-medium">
            Status DITERIMA menunggu tindak lanjut &rarr;
          </p>
        </Link>
      </div>

      {/* Grafik Distribusi Recharts */}
      {stats && (
        <DistributionChart
          byFertilizer={stats.distributionByFertilizer}
          byKiosk={stats.distributionByKiosk}
        />
      )}

      {/* 2 Tabel Ringkasan Cepat */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* 5 Anomali Terbaru */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900">
              5 Anomali Terbaru
            </h2>
            <Link
              href="/admin/anomali"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
            >
              Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              <p className="text-sm text-slate-500 py-4">Memuat data anomali...</p>
            ) : !stats || stats.recentAnomalies.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                Belum ada peringatan anomali tercatat.
              </p>
            ) : (
              stats.recentAnomalies.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-slate-200 p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge variant={a.severity === "RED" ? "rose" : "amber"}>
                        {a.severity}
                      </Badge>
                      <span className="text-xs font-bold text-slate-900">
                        {ANOMALY_RULE_LABELS[a.ruleType] ?? a.ruleType}
                      </span>
                    </div>
                    <Badge variant="slate">
                      {ANOMALY_STATUS_LABELS[a.status] ?? a.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600">{a.message}</p>
                  <p className="text-[11px] text-slate-400">
                    {a.kiosk.name} · {a.redemption.receiptCode} ·{" "}
                    {formatDateTimeWIB(a.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* 5 Laporan Anonim Terbaru */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900">
              5 Laporan Anonim Terbaru
            </h2>
            <Link
              href="/admin/laporan"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
            >
              Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              <p className="text-sm text-slate-500 py-4">Memuat laporan anonim...</p>
            ) : !stats || stats.recentReports.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                Belum ada laporan anonim masuk.
              </p>
            ) : (
              stats.recentReports.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-slate-200 p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-slate-900">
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
                  <p className="text-xs font-semibold text-slate-800">
                    {REPORT_CATEGORY_LABELS[r.category] ?? r.category} —{" "}
                    {r.locationDetail}
                  </p>
                  <p className="text-[11px] text-slate-400">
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

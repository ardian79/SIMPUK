"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  ShoppingCart,
  ReceiptText,
  Banknote,
  ArrowRight,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/format";

interface StockItem {
  id: string;
  currentQty: number;
  fertilizer: {
    id: string;
    code: string;
    name: string;
    hetPrice: number;
    unit: string;
  };
}

interface KiosDashboardData {
  kiosk: {
    code: string;
    name: string;
    village: string;
    district: string;
    address: string;
  };
  stocks: StockItem[];
  todaySummary: {
    txCount: number;
    totalSacks: number;
    totalRevenue: number;
  };
}

export default function KiosDashboardPage() {
  const [data, setData] = useState<KiosDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/kios/stocks", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDashboard();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header & Tombol Cepat Kasir */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-700 to-emerald-600 p-6 text-white shadow-sm">
        <div>
          <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold">
            {data?.kiosk.code ?? "KIOS RESMI"}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
            {data?.kiosk.name ?? "Dashboard Kios Resmi"}
          </h1>
          {data && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-emerald-100">
              <MapPin className="h-4 w-4 shrink-0" />
              {data.kiosk.address}
            </p>
          )}
        </div>

        <Link
          href="/kios/tebus"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
        >
          <ShoppingCart className="h-5 w-5" />
          Proses Penebusan Baru
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Ringkasan Transaksi Hari Ini */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-extrabold text-slate-900">
            Ringkasan Transaksi Hari Ini (WIB)
          </h2>
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Segarkan
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Jumlah Transaksi
              </span>
              <ReceiptText className="h-5 w-5 text-emerald-700" />
            </div>
            <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
              {loading ? "—" : data?.todaySummary.txCount ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-500">Penebusan hari ini</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Pupuk Tersalurkan
              </span>
              <Package className="h-5 w-5 text-emerald-700" />
            </div>
            <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
              {loading ? "—" : `${data?.todaySummary.totalSacks ?? 0} sak`}
            </p>
            <p className="mt-1 text-xs text-slate-500">Total keluar hari ini</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Nilai Penebusan HET
              </span>
              <Banknote className="h-5 w-5 text-emerald-700" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold tabular-nums text-emerald-700">
              {loading ? "—" : formatRupiah(data?.todaySummary.totalRevenue ?? 0)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Sesuai harga HET terkunci</p>
          </div>
        </div>
      </div>

      {/* Saldo Stok Kios Saat Ini */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-extrabold text-slate-900">
            Saldo Stok Kios Saat Ini
          </h2>
          <Link
            href="/kios/riwayat"
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Lihat Buku Kas Mutasi &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Memuat saldo stok kios...
            </div>
          ) : !data || data.stocks.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Belum ada alokasi stok pupuk tercatat untuk kios ini.
            </div>
          ) : (
            data.stocks.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge variant="emerald">{s.fertilizer.code}</Badge>
                    {s.currentQty <= 15 && (
                      <Badge variant="amber">Stok Menipis</Badge>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {s.fertilizer.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    HET Resmi:{" "}
                    <span className="font-semibold tabular-nums text-slate-800">
                      {formatRupiah(s.fertilizer.hetPrice)}
                    </span>{" "}
                    / {s.fertilizer.unit}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-semibold text-slate-500">
                    Tersedia
                  </div>
                  <div className="text-3xl font-extrabold tabular-nums text-slate-900">
                    {s.currentQty}
                  </div>
                  <div className="text-xs font-medium text-slate-500">sak</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

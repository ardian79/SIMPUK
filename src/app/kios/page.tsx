"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingCart,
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
    <div className="space-y-8">
      {/* Header Kios */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-[#E4E0D8] bg-white p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#1A1916]">
              {data?.kiosk.name ?? "Dashboard Kios Resmi"}
            </h1>
            {data?.kiosk.code && (
              <span className="rounded-md border border-[#D6D1C6] bg-[#F7F5F0] px-2 py-0.5 font-mono text-xs text-[#524E46]">
                {data.kiosk.code}
              </span>
            )}
          </div>
          {data && (
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#524E46]">
              <MapPin
                className="h-4 w-4 text-[#166534] shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              {data.kiosk.address}
            </p>
          )}
        </div>

        <Link
          href="/kios/tebus"
          className="btn-press inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#166534] px-5 text-sm font-medium text-white hover:bg-[#14532D]"
        >
          <ShoppingCart className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Proses penebusan baru
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      {/* Ringkasan Transaksi Hari Ini (Hairline Ledger Strip) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-[#1A1916]">
            Ringkasan transaksi hari ini (WIB)
          </h2>
          <button
            type="button"
            onClick={loadDashboard}
            className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-3 text-xs font-medium text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
            Segarkan
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E4E0D8] rounded-xl border border-[#E4E0D8] bg-white overflow-hidden">
          <div className="p-5">
            <span className="text-xs font-medium text-[#6E695E]">
              Jumlah transaksi
            </span>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#1A1916]">
              {loading ? "—" : data?.todaySummary.txCount ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#6E695E]">Penebusan tercatat hari ini</p>
          </div>

          <div className="p-5">
            <span className="text-xs font-medium text-[#6E695E]">
              Pupuk tersalurkan
            </span>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#1A1916]">
              {loading ? "—" : `${data?.todaySummary.totalSacks ?? 0} sak`}
            </p>
            <p className="mt-1 text-xs text-[#6E695E]">Total keluar hari ini</p>
          </div>

          <div className="p-5">
            <span className="text-xs font-medium text-[#6E695E]">
              Nilai penebusan HET
            </span>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#166534]">
              {loading ? "—" : formatRupiah(data?.todaySummary.totalRevenue ?? 0)}
            </p>
            <p className="mt-1 text-xs text-[#6E695E]">Sesuai harga HET terkunci</p>
          </div>
        </div>
      </div>

      {/* Saldo Stok Kios Saat Ini */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-[#1A1916]">
            Saldo stok kios saat ini
          </h2>
          <Link
            href="/kios/riwayat"
            className="text-xs font-medium text-[#166534] hover:underline underline-offset-4"
          >
            Lihat buku kas mutasi &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-6 text-sm text-[#6E695E]">
              Memuat saldo stok kios...
            </div>
          ) : !data || data.stocks.length === 0 ? (
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-6 text-sm text-[#6E695E]">
              Belum ada alokasi stok pupuk tercatat untuk kios ini.
            </div>
          ) : (
            data.stocks.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-[#E4E0D8] bg-white p-6 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="rounded-md border border-[#166534]/20 bg-[#EEF5F0] px-2 py-0.5 font-mono text-xs font-medium text-[#14532D]">
                      {s.fertilizer.code}
                    </span>
                    {s.currentQty <= 15 && (
                      <Badge variant="amber">Stok menipis</Badge>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-[#1A1916]">
                    {s.fertilizer.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#6E695E]">
                    HET resmi{" "}
                    <span className="font-medium tabular-nums text-[#1A1916]">
                      {formatRupiah(s.fertilizer.hetPrice)}
                    </span>{" "}
                    / {s.fertilizer.unit}
                  </p>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="text-xs text-[#6E695E]">Tersedia</div>
                  <div className="mt-0.5 text-3xl font-semibold text-[#1A1916]">
                    {s.currentQty}
                  </div>
                  <div className="text-xs text-[#6E695E]">sak</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

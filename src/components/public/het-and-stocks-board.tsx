"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Tag,
  Store,
  Search,
  MapPin,
  Megaphone,
  ShieldAlert,
  RefreshCw,
} from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/format";

interface FertilizerInfo {
  id: string;
  code: string;
  name: string;
  hetPrice: number;
  unit: string;
}

interface KioskStockInfo {
  id: string;
  fertilizerId: string;
  currentQty: number;
  fertilizer: {
    id: string;
    code: string;
    name: string;
    unit: string;
  };
}

interface KioskInfo {
  id: string;
  code: string;
  name: string;
  village: string;
  district: string;
  address: string;
  stocks: KioskStockInfo[];
}

export function HetAndStocksBoard() {
  const [fertilizers, setFertilizers] = useState<FertilizerInfo[]>([]);
  const [kiosks, setKiosks] = useState<KioskInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/public/info", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setFertilizers(data.fertilizers ?? []);
        setKiosks(data.kiosks ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const filteredKiosks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return kiosks;
    return kiosks.filter(
      (k) =>
        k.name.toLowerCase().includes(q) ||
        k.village.toLowerCase().includes(q) ||
        k.district.toLowerCase().includes(q) ||
        k.code.toLowerCase().includes(q)
    );
  }, [kiosks, query]);

  return (
    <section className="py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Daftar HET Resmi */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Tag className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Daftar HET Resmi
                  </h2>
                  <p className="text-xs text-slate-500">
                    Harga Eceran Tertinggi Pemerintah (Terkunci di Sistem)
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                  Memuat daftar harga HET resmi...
                </div>
              ) : fertilizers.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                  Belum ada data pupuk terdaftar.
                </div>
              ) : (
                fertilizers.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between gap-4"
                  >
                    <div>
                      <Badge variant="emerald" className="mb-1.5">
                        {f.code}
                      </Badge>
                      <h3 className="font-bold text-slate-900">{f.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Satuan: {f.unit}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-medium text-slate-500">
                        HET Resmi
                      </div>
                      <div className="text-xl font-extrabold tabular-nums text-emerald-700">
                        {formatRupiah(f.hetPrice)}
                      </div>
                      <div className="text-[11px] text-slate-400">per sak</div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Banner Lapor Pelanggaran */}
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-rose-950">
                    Menemukan Penjualan di Atas HET?
                  </h3>
                  <p className="mt-1 text-xs text-rose-900/80 leading-relaxed">
                    Laporkan secara <strong>100% anonim</strong> tanpa mencantumkan
                    nama, NIK, atau nomor HP. Anda akan menerima kode tiket untuk
                    memantau tindak lanjut Dinas Pertanian.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href="/lapor"
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white shadow-sm hover:bg-rose-700"
                    >
                      <Megaphone className="h-3.5 w-3.5" />
                      Lapor Pelanggaran
                    </Link>
                    <Link
                      href="/lacak"
                      className="inline-flex h-10 items-center rounded-xl border border-rose-300 bg-white px-4 text-xs font-bold text-rose-700 hover:bg-rose-50"
                    >
                      Lacak Kode Tiket
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Tabel Stok Kios Resmi */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Stok Kios Resmi Real-Time
                  </h2>
                  <p className="text-xs text-slate-500">
                    Ketersediaan pupuk subsidi di kios resmi Kecamatan Silo
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={loadData}
                className="inline-flex h-10 items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Muat Ulang
              </button>
            </div>

            <search>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <label htmlFor="kiosk-filter" className="sr-only">
                  Cari nama kios atau desa
                </label>
                <input
                  id="kiosk-filter"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari nama kios atau desa (misal: Silo, Garahan)..."
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </search>

            <TableWrapper label="Tabel Stok Pupuk Kios Resmi">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3 border-b border-slate-200">
                      Kios Resmi &amp; Lokasi
                    </th>
                    {fertilizers.map((f) => (
                      <th
                        key={f.id}
                        className="px-4 py-3 border-b border-slate-200 text-right"
                      >
                        {f.code}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={Math.max(2, fertilizers.length + 1)}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        Memuat data stok kios...
                      </td>
                    </tr>
                  ) : filteredKiosks.length === 0 ? (
                    <tr>
                      <td
                        colSpan={Math.max(2, fertilizers.length + 1)}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        Tidak ditemukan kios resmi yang cocok dengan pencarian Anda.
                      </td>
                    </tr>
                  ) : (
                    filteredKiosks.map((kiosk) => {
                      const stockByFert = new Map(
                        kiosk.stocks.map((s) => [s.fertilizerId, s.currentQty])
                      );
                      return (
                        <tr key={kiosk.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-4">
                            <div className="font-bold text-slate-900">
                              {kiosk.name}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                              {kiosk.village}, {kiosk.district}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-400">
                              {kiosk.address}
                            </div>
                          </td>
                          {fertilizers.map((f) => {
                            const qty = stockByFert.get(f.id) ?? 0;
                            return (
                              <td
                                key={f.id}
                                className="px-4 py-4 text-right align-top tabular-nums"
                              >
                                <span
                                  className={
                                    qty > 15
                                      ? "inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-sm font-bold text-emerald-800"
                                      : qty > 0
                                        ? "inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-800"
                                        : "inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1 text-sm font-bold text-rose-700"
                                  }
                                >
                                  {qty} sak
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </TableWrapper>
          </div>
        </div>
      </div>
    </section>
  );
}

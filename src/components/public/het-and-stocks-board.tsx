"use client";

import { useEffect, useState, useMemo } from "react";
import { Search, MapPin, RefreshCw, Lock } from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { ImageSlot } from "@/components/ui/image-slot";
import { Reveal } from "@/components/ui/reveal";
import { formatKg, formatRupiah } from "@/lib/format";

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
    <section
      id="het-stok"
      className="scroll-mt-16 border-b border-[#E4E0D8] bg-[#F3F0E8]/75 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#1A1916]">
                Harga HET Resmi &amp; Stok Kios
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#524E46]">
                Pantau harga acuan pemerintah dan ketersediaan stok pupuk di
                kios resmi secara transparan.
              </p>
            </div>

            <button
              type="button"
              onClick={loadData}
              className="btn-press inline-flex h-10 items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#D6D1C6] bg-white px-3.5 text-xs font-medium text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
              Muat Ulang
            </button>
          </div>
        </Reveal>

        <div className="space-y-6">
          {/* Baris 1: Foto Distribusi + Daftar HET Pemerintah sejajar tinggi */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <Reveal delayMs={60} className="lg:col-span-5">
              <div className="h-full min-h-[220px] w-full overflow-hidden rounded-xl border border-[#E4E0D8] bg-white">
                <ImageSlot
                  src="/images/section-het.webp"
                  alt="Distribusi pupuk bersubsidi resmi"
                  placeholderPath="public/images/section-het.webp"
                  placeholderLabel="Gambar section HET & Stok (1200×800)"
                  variant="card"
                />
              </div>
            </Reveal>

            <Reveal delayMs={100} className="lg:col-span-7">
              <div className="h-full rounded-xl border border-[#E4E0D8] bg-white flex flex-col overflow-hidden card-lift">
                <div className="flex items-center justify-between border-b border-[#E4E0D8] bg-[#FBFBF9] px-5 py-3.5">
                  <span className="text-xs font-semibold text-[#1A1916]">
                    Daftar HET Pemerintah
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#166534]/20 bg-[#EEF5F0] px-2 py-0.5 text-xs font-medium text-[#166534]">
                    <Lock className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                    Harga Terkunci
                  </span>
                </div>

                {loading ? (
                  <div className="flex-1 flex items-center justify-center p-6 text-sm text-[#6E695E]">
                    Memuat daftar harga HET resmi...
                  </div>
                ) : fertilizers.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center p-6 text-sm text-[#6E695E]">
                    Belum ada data pupuk terdaftar.
                  </div>
                ) : (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E4E0D8]">
                    {fertilizers.map((f) => (
                      <div
                        key={f.id}
                        className="flex flex-col justify-between gap-4 p-5 sm:p-6"
                      >
                        <div>
                          <span className="inline-block rounded-md border border-[#166534]/20 bg-[#EEF5F0] px-2 py-0.5 font-mono text-xs font-medium text-[#14532D] mb-2">
                            {f.code}
                          </span>
                          <h3 className="text-sm font-semibold text-[#1A1916]">
                            {f.name}
                          </h3>
                        </div>
                        <div className="tabular-nums">
                          <div className="text-2xl font-semibold text-[#166534]">
                            {formatRupiah(f.hetPrice)}
                          </div>
                          <div className="text-xs text-[#6E695E]">
                            per {f.unit} (HET Resmi)
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-[#E4E0D8] bg-[#FBFBF9] px-5 py-3 text-xs text-[#6E695E]">
                  Harga Eceran Tertinggi diterapkan otomatis pada setiap transaksi penebusan resmi di kios.
                </div>
              </div>
            </Reveal>
          </div>

          {/* Baris 2: Stok Kios Resmi penuh dan proporsional */}
          <Reveal delayMs={140} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h3 className="text-base font-semibold text-[#1A1916]">
                  Ketersediaan Stok Kios Resmi
                </h3>
                {!loading && (
                  <span className="rounded-md border border-[#E4E0D8] bg-white px-2 py-0.5 text-xs font-medium text-[#524E46] tabular-nums">
                    {filteredKiosks.length} Kios
                  </span>
                )}
              </div>

              <search className="w-full sm:w-80">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E695E]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <label htmlFor="kiosk-filter" className="sr-only">
                    Cari nama kios atau desa
                  </label>
                  <input
                    id="kiosk-filter"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari nama kios atau desa"
                    className="h-10 w-full rounded-lg border border-[#D6D1C6] bg-white pl-10 pr-4 text-sm text-[#1A1916] placeholder:text-[#8A8478] focus:border-[#166534] focus:outline-none"
                  />
                </div>
              </search>
            </div>

            <TableWrapper label="Tabel Stok Pupuk Kios Resmi">
              <table className="w-full text-sm">
                <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
                  <tr>
                    <th className="px-5 py-3.5 border-b border-[#E4E0D8] text-left">
                      Kios Resmi
                    </th>
                    <th className="px-5 py-3.5 border-b border-[#E4E0D8] text-center">
                      Desa
                    </th>
                    {fertilizers.map((f) => (
                      <th
                        key={f.id}
                        className="px-5 py-3.5 border-b border-[#E4E0D8] text-center font-mono"
                      >
                        {f.code}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E0D8] bg-white">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={Math.max(3, fertilizers.length + 2)}
                        className="px-5 py-8 text-center text-[#6E695E]"
                      >
                        Memuat data stok kios...
                      </td>
                    </tr>
                  ) : filteredKiosks.length === 0 ? (
                    <tr>
                      <td
                        colSpan={Math.max(3, fertilizers.length + 2)}
                        className="px-5 py-8 text-center text-[#6E695E]"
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
                        <tr key={kiosk.id} className="hover:bg-[#F7F5F0]/60 transition-colors">
                          <td className="px-5 py-4 text-left font-medium text-[#1A1916]">
                            {kiosk.name}
                          </td>
                          <td className="px-5 py-4 text-center text-xs text-[#524E46] whitespace-nowrap">
                            <span className="inline-flex items-center justify-center gap-1.5">
                              <MapPin
                                className="h-3.5 w-3.5 text-[#166534] shrink-0"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                              {kiosk.village}
                            </span>
                          </td>
                          {fertilizers.map((f) => {
                            const qty = stockByFert.get(f.id) ?? 0;
                            return (
                              <td
                                key={f.id}
                                className="px-5 py-4 text-center tabular-nums whitespace-nowrap"
                              >
                                <span
                                  className={
                                    qty > 750
                                      ? "font-semibold text-[#166534]"
                                      : qty > 0
                                        ? "font-semibold text-[#92400E]"
                                        : "font-semibold text-[#B91C1C]"
                                  }
                                >
                                  {formatKg(qty)}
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
          </Reveal>
        </div>
      </div>
    </section>
  );
}

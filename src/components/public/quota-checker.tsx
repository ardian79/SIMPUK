"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Search,
  QrCode,
  MapPin,
  Sprout,
  AlertCircle,
  Printer,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Reveal } from "@/components/ui/reveal";
import { ACTIVE_SEASON, formatKg, formatRupiah } from "@/lib/format";

interface QuotaItem {
  id: string;
  fertilizerId: string;
  fertilizerCode: string;
  fertilizerName: string;
  unit: string;
  hetPrice: number;
  allocatedQty: number;
  redeemedQty: number;
  remainingQty: number;
}

interface QuotaResult {
  seasonYear: string;
  farmer: {
    id: string;
    maskedName: string;
    fullName: string;
    maskedNik: string;
    qrToken: string;
    village: string;
    district: string;
    landAreaHa: number;
    commodity: string;
  };
  quotas: QuotaItem[];
}

export function QuotaChecker() {
  const [nik, setNik] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuotaResult | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const fetchQuota = async (targetNik: string) => {
    const cleaned = targetNik.replace(/\D/g, "");
    setError(null);

    if (!/^\d{16}$/.test(cleaned)) {
      setResult(null);
      setError("NIK harus terdiri dari tepat 16 digit angka.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/public/quota?nik=${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setError(data.error ?? "Gagal memeriksa kuota.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchQuota(nik);
  };

  return (
    <section
      id="cek-kuota"
      className="scroll-mt-16 border-b border-[#E4E0D8] bg-[#F7F5F0] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#1A1916]">
              Cek Kuota Pupuk e-RDKK
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#524E46]">
              Masukkan 16 digit NIK untuk memeriksa sisa kuota musim tanam{" "}
              <span className="font-mono text-xs text-[#1A1916]">{ACTIVE_SEASON}</span>{" "}
              dan mengunduh Kartu QR penebusan.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={70}>
          <div className="mt-8 rounded-xl border border-[#E4E0D8] bg-white p-5 sm:p-6 card-lift">
            <search>
              <form onSubmit={handleSubmit} className="space-y-3">
                <label
                  htmlFor="nik-search-input"
                  className="block text-sm font-medium text-[#1A1916]"
                >
                  Nomor Induk Kependudukan (16 Digit)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E695E]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <input
                      id="nik-search-input"
                      name="nik"
                      type="text"
                      inputMode="numeric"
                      maxLength={16}
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="search"
                      value={nik}
                      onChange={(e) => {
                        const digitsOnly = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 16);
                        setNik(digitsOnly);
                        if (error) setError(null);
                      }}
                      aria-invalid={Boolean(error)}
                      placeholder="Masukkan 16 digit NIK"
                      className="h-12 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] pl-10 pr-4 font-mono text-sm text-[#1A1916] placeholder:font-sans placeholder:text-[#8A8478] focus:border-[#166534] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-press inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#166534] px-6 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? "Memeriksa..." : "Cek Kuota"}
                  </button>
                </div>
              </form>
            </search>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-3.5 text-sm text-[#991B1B]"
              >
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}
          </div>
        </Reveal>

        {/* Hasil Pencarian Kuota Petani */}
        {result && (
          <div
            aria-live="polite"
            className="mt-6 rounded-xl border border-[#166534]/25 bg-white overflow-hidden animate-hero-rise"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E4E0D8] bg-[#EEF5F0]/55 px-6 py-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <Badge variant="emerald">Terdaftar e-RDKK</Badge>
                  <span className="rounded-md border border-[#D6D1C6] bg-white px-2 py-0.5 font-mono text-xs text-[#524E46]">
                    {result.seasonYear}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-[#1A1916]">
                  {result.farmer.maskedName}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#524E46]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#166534]" strokeWidth={1.5} aria-hidden="true" />
                    {result.farmer.village}, {result.farmer.district}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sprout className="h-4 w-4 text-[#166534]" strokeWidth={1.5} aria-hidden="true" />
                    {result.farmer.commodity} ({result.farmer.landAreaHa} Ha)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="btn-press inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
              >
                <QrCode className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Tampilkan Kartu QR
              </button>
            </div>

            <div className="p-6">
              <TableWrapper label="Rincian Kuota Pupuk Petani">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
                    <tr>
                      <th className="px-4 py-3 border-b border-[#E4E0D8] text-left">Jenis Pupuk</th>
                      <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">HET / kg</th>
                      <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Alokasi</th>
                      <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Ditebus</th>
                      <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Sisa Kuota</th>
                      <th className="px-4 py-3 border-b border-[#E4E0D8] text-center min-w-[140px]">Serapan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E0D8] bg-white">
                    {result.quotas.map((q) => {
                      const pct =
                        q.allocatedQty > 0
                          ? Math.min(100, Math.round((q.redeemedQty / q.allocatedQty) * 100))
                          : 0;
                      return (
                        <tr key={q.id}>
                          <td className="px-4 py-3.5 text-left font-medium text-[#1A1916]">
                            {q.fertilizerName}
                          </td>
                          <td className="px-4 py-3.5 text-center font-medium tabular-nums text-[#1A1916] whitespace-nowrap">
                            {formatRupiah(q.hetPrice)}
                          </td>
                          <td className="px-4 py-3.5 text-center tabular-nums text-[#524E46] whitespace-nowrap">
                            {formatKg(q.allocatedQty)}
                          </td>
                          <td className="px-4 py-3.5 text-center tabular-nums text-[#524E46] whitespace-nowrap">
                            {formatKg(q.redeemedQty)}
                          </td>
                          <td className="px-4 py-3.5 text-center tabular-nums whitespace-nowrap">
                            <span
                              className={
                                q.remainingQty > 0
                                  ? "font-semibold text-[#166534]"
                                  : "font-medium text-[#6E695E]"
                              }
                            >
                              {formatKg(q.remainingQty)}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            <div className="flex items-center justify-center gap-2.5">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EFECE4]">
                                <div
                                  className="h-full rounded-full bg-[#166534]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="w-9 text-center font-mono text-xs tabular-nums text-[#524E46]">
                                {pct}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </TableWrapper>
              <p className="mt-3 text-xs text-[#6E695E]">
                Nama disamarkan di tampilan publik demi privasi. Buka Kartu QR
                untuk verifikasi resmi saat penebusan di kios.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Modal Kartu QR Petani */}
      {result && (
        <Modal
          open={qrModalOpen}
          onClose={() => setQrModalOpen(false)}
          title="Kartu QR Penebusan Petani"
          description="Tunjukkan kode QR ini kepada petugas kios resmi saat menebus pupuk bersubsidi."
          maxWidthClass="max-w-md"
        >
          <div className="rounded-xl border border-[#166534] bg-white p-6 text-center">
            <div className="flex items-center justify-between border-b border-[#E4E0D8] pb-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#166534]">
                <Sprout className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Kartu Resmi SIMPUK
              </span>
              <span className="font-mono text-[#524E46]">{result.seasonYear}</span>
            </div>

            <div className="mx-auto my-5 inline-flex rounded-xl border border-[#E4E0D8] bg-white p-4">
              <QRCodeSVG
                value={result.farmer.qrToken}
                size={188}
                level="M"
                includeMargin={false}
              />
            </div>

            <p className="font-mono text-xs text-[#6E695E] mb-4">
              {result.farmer.qrToken}
            </p>

            <div className="rounded-lg border border-[#E4E0D8] bg-[#F7F5F0] p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#6E695E]">Nama petani</span>
                <span className="font-semibold text-[#1A1916] text-right">
                  {result.farmer.fullName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#6E695E]">NIK</span>
                <span className="font-mono text-xs font-medium text-[#1A1916]">
                  {result.farmer.maskedNik}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#6E695E]">Wilayah</span>
                <span className="font-medium text-[#1A1916] text-right">
                  {result.farmer.village}, {result.farmer.district}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#6E695E]">Komoditas</span>
                <span className="font-medium text-[#1A1916] text-right">
                  {result.farmer.commodity} ({result.farmer.landAreaHa} Ha)
                </span>
              </div>
            </div>

            <p className="mt-3 text-xs text-[#6E695E]">
              QR memuat token verifikasi (bukan NIK mentah). Harga penebusan terkunci sesuai HET.
            </p>
          </div>

          <div className="mt-5 flex justify-end gap-2 no-print">
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              className="btn-press h-10 rounded-lg border border-[#D6D1C6] bg-white px-4 text-sm font-medium text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-press inline-flex h-10 items-center gap-2 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
            >
              <Printer className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Cetak / Simpan Kartu
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

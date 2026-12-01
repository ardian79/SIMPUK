"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Search,
  QrCode,
  MapPin,
  Sprout,
  AlertCircle,
  CheckCircle2,
  Printer,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { ACTIVE_SEASON, formatRupiah } from "@/lib/format";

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

const DEMO_NIKS = [
  { nik: "3509120101750001", label: "Slamet Riyadi (Desa Silo)" },
  { nik: "3509120203800002", label: "Siti Aminah (Desa Silo)" },
  { nik: "3509120506780003", label: "Ahmad Fauzi (Desa Silo)" },
];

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
    <section className="border-b border-slate-200 bg-gradient-to-b from-emerald-50/80 via-white to-slate-50 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 mb-4">
            <ShieldCheck className="h-3.5 w-3.5" />
            Transparansi Publik e-RDKK · Musim Tanam {ACTIVE_SEASON}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Cek Kuota Pupuk Bersubsidi &amp; Harga HET Resmi
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Petani di Kecamatan Silo, Kabupaten Jember dapat memeriksa sisa kuota
            e-RDKK, mengunduh Kartu QR penebusan, dan memantau stok kios resmi
            secara langsung tanpa perantara dan tanpa login.
          </p>
        </div>

        {/* Form Pencarian NIK */}
        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <search>
            <form onSubmit={handleSubmit} className="space-y-3">
              <label
                htmlFor="nik-search-input"
                className="block text-sm font-semibold text-slate-800"
              >
                Nomor Induk Kependudukan (NIK 16 Digit)
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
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
                      const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 16);
                      setNik(digitsOnly);
                      if (error) setError(null);
                    }}
                    aria-invalid={Boolean(error)}
                    aria-describedby="nik-help"
                    placeholder="Contoh: 3509120101750001"
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 font-mono tracking-wider text-slate-900 placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60"
                >
                  <Search className="h-4 w-4" />
                  {loading ? "Mencari..." : "Cek Kuota Saya"}
                </button>
              </div>
              <div
                id="nik-help"
                className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500"
              >
                <span>Coba NIK demo Desa Silo:</span>
                {DEMO_NIKS.map((demo) => (
                  <button
                    key={demo.nik}
                    type="button"
                    onClick={() => {
                      setNik(demo.nik);
                      fetchQuota(demo.nik);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    {demo.label}
                  </button>
                ))}
              </div>
            </form>
          </search>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
            >
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Hasil Pencarian Kuota Petani */}
          {result && (
            <div
              aria-live="polite"
              className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-emerald-200/70">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="emerald">
                      <UserCheck className="h-3.5 w-3.5" />
                      Terdaftar e-RDKK {result.seasonYear}
                    </Badge>
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {result.farmer.maskedName}
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-emerald-700" />
                      {result.farmer.village}, {result.farmer.district}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sprout className="h-4 w-4 text-emerald-700" />
                      {result.farmer.commodity} ({result.farmer.landAreaHa} Ha)
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
                >
                  <QrCode className="h-4 w-4" />
                  Tampilkan Kartu QR
                </button>
              </div>

              <div className="mt-5">
                <TableWrapper label="Rincian Kuota Pupuk Petani">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <tr>
                        <th className="px-4 py-3 border-b border-slate-200">Jenis Pupuk</th>
                        <th className="px-4 py-3 border-b border-slate-200 text-right">HET Resmi</th>
                        <th className="px-4 py-3 border-b border-slate-200 text-right">Alokasi</th>
                        <th className="px-4 py-3 border-b border-slate-200 text-right">Sudah Ditebus</th>
                        <th className="px-4 py-3 border-b border-slate-200 text-right">Sisa Kuota</th>
                        <th className="px-4 py-3 border-b border-slate-200 min-w-[150px]">Serapan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {result.quotas.map((q) => {
                        const pct =
                          q.allocatedQty > 0
                            ? Math.min(100, Math.round((q.redeemedQty / q.allocatedQty) * 100))
                            : 0;
                        return (
                          <tr key={q.id}>
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-slate-900">
                                {q.fertilizerName}
                              </div>
                              <div className="text-xs text-slate-500">{q.unit}</div>
                            </td>
                            <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">
                              {formatRupiah(q.hetPrice)}
                            </td>
                            <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-700">
                              {q.allocatedQty} sak
                            </td>
                            <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-700">
                              {q.redeemedQty} sak
                            </td>
                            <td className="px-4 py-3.5 text-right tabular-nums">
                              <span
                                className={
                                  q.remainingQty > 0
                                    ? "font-extrabold text-emerald-700"
                                    : "font-bold text-slate-400"
                                }
                              >
                                {q.remainingQty} sak
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2">
                                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-emerald-600 transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="w-9 text-right text-xs font-semibold tabular-nums text-slate-600">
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
                <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  Nama disamarkan di tampilan publik demi privasi. Klik &ldquo;Tampilkan Kartu QR&rdquo; untuk kartu penebusan resmi di kios.
                </p>
              </div>
            </div>
          )}
        </div>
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
          <div className="rounded-2xl border-2 border-emerald-700 bg-white p-6 text-center">
            <div className="flex items-center justify-center gap-2 text-emerald-800 mb-3">
              <Sprout className="h-5 w-5" />
              <span className="text-sm font-extrabold tracking-wide uppercase">
                KARTU RESMI SIMPUK · {result.seasonYear}
              </span>
            </div>

            <div className="mx-auto my-4 inline-flex rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <QRCodeSVG
                value={result.farmer.qrToken}
                size={196}
                level="M"
                includeMargin={false}
              />
            </div>

            <p className="font-mono text-xs text-slate-500 mb-3">
              Token QR: {result.farmer.qrToken}
            </p>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-left space-y-1.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Nama Petani</span>
                <span className="font-bold text-slate-900 text-right">
                  {result.farmer.fullName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">NIK</span>
                <span className="font-mono font-semibold text-slate-800">
                  {result.farmer.maskedNik}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Wilayah</span>
                <span className="font-semibold text-slate-800 text-right">
                  {result.farmer.village}, {result.farmer.district}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Komoditas / Lahan</span>
                <span className="font-semibold text-slate-800 text-right">
                  {result.farmer.commodity} ({result.farmer.landAreaHa} Ha)
                </span>
              </div>
            </div>

            <p className="mt-3 text-[11px] text-slate-500">
              QR berisi token verifikasi terenkripsi (bukan NIK mentah). Harga penebusan terkunci otomatis sesuai HET pemerintah.
            </p>
          </div>

          <div className="mt-5 flex justify-end gap-2 no-print">
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              className="h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              <Printer className="h-4 w-4" />
              Cetak / Simpan Kartu
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

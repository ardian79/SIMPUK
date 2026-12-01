"use client";

import { useState, useCallback } from "react";
import {
  Search,
  QrCode,
  Lock,
  Upload,
  AlertCircle,
  CheckCircle2,
  UserCheck,
  MapPin,
  Sprout,
  Minus,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { QrScannerModal } from "@/components/kios/qr-scanner-modal";
import {
  DigitalReceiptModal,
  type ReceiptData,
} from "@/components/kios/digital-receipt-modal";
import { ACTIVE_SEASON, formatRupiah } from "@/lib/format";

interface FarmerQuotaOption {
  id: string;
  fertilizerId: string;
  fertilizerCode: string;
  fertilizerName: string;
  unit: string;
  hetPrice: number;
  allocatedQty: number;
  redeemedQty: number;
  remainingQty: number;
  kioskStockQty: number;
}

interface LookupResult {
  seasonYear: string;
  farmer: {
    id: string;
    nik: string;
    maskedNik: string;
    qrToken: string;
    fullName: string;
    village: string;
    district: string;
    landAreaHa: number;
    commodity: string;
  };
  quotas: FarmerQuotaOption[];
}

export default function KiosTebusPage() {
  const [query, setQuery] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [farmerData, setFarmerData] = useState<LookupResult | null>(null);

  const [scannerOpen, setScannerOpen] = useState(false);

  // Step 2 Form state
  const [selectedFertId, setSelectedFertId] = useState("");
  const [qty, setQty] = useState(1);
  const [proofPhoto, setProofPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Step 3 Struk Modal state
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [receiptRemainingQuota, setReceiptRemainingQuota] = useState<number | null>(null);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);

  const performLookup = useCallback(async (searchValue: string) => {
    const trimmed = searchValue.trim();
    setLookupError(null);
    setSubmitError(null);

    if (!trimmed) {
      setLookupError("Masukkan 16 digit NIK atau scan Kartu QR petani.");
      return;
    }

    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/kios/lookup?q=${encodeURIComponent(trimmed)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) {
        setFarmerData(null);
        setLookupError(data.error ?? "Data petani tidak ditemukan.");
      } else {
        setFarmerData(data);
        const firstAvailable =
          data.quotas.find((q: FarmerQuotaOption) => q.remainingQty > 0) ??
          data.quotas[0];
        setSelectedFertId(firstAvailable?.fertilizerId ?? "");
        setQty(1);
      }
    } catch {
      setLookupError("Gagal menghubungi server saat mencari data petani.");
    } finally {
      setLookupLoading(false);
    }
  }, []);

  const selectedQuota =
    farmerData?.quotas.find((q) => q.fertilizerId === selectedFertId) ?? null;

  const maxAllowedQty = selectedQuota
    ? Math.max(0, Math.min(selectedQuota.remainingQty, selectedQuota.kioskStockQty))
    : 0;

  const totalPrice = selectedQuota ? qty * selectedQuota.hetPrice : 0;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setProofPhoto(file);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmitRedemption = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!farmerData || !selectedQuota) {
      setSubmitError("Pilih petani dan jenis pupuk terlebih dahulu.");
      return;
    }
    if (qty < 1) {
      setSubmitError("Jumlah penebusan minimal 1 sak.");
      return;
    }
    if (qty > selectedQuota.remainingQty) {
      setSubmitError("Jumlah penebusan melebihi sisa kuota petani.");
      return;
    }
    if (qty > selectedQuota.kioskStockQty) {
      setSubmitError("Stok pupuk di kios tidak mencukupi.");
      return;
    }
    if (!proofPhoto) {
      setSubmitError("Foto bukti serah terima wajib diunggah.");
      return;
    }

    setSubmitLoading(true);
    try {
      const formData = new FormData();
      formData.append("farmerId", farmerData.farmer.id);
      formData.append("fertilizerId", selectedQuota.fertilizerId);
      formData.append("qty", String(qty));
      formData.append("proofPhoto", proofPhoto);

      const res = await fetch("/api/kios/redemptions", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setSubmitError(data.error ?? "Gagal menyimpan transaksi penebusan.");
      } else {
        setReceipt(data.redemption);
        setReceiptRemainingQuota(data.remainingQuota);
        setReceiptModalOpen(true);

        // Reset foto & refresh sisa kuota petani terbaru
        setProofPhoto(null);
        if (photoPreview) URL.revokeObjectURL(photoPreview);
        setPhotoPreview(null);
        setQty(1);
        await performLookup(farmerData.farmer.nik);
      }
    } catch {
      setSubmitError("Gangguan jaringan saat menyimpan penebusan.");
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Kasir Penebusan Pupuk Bersubsidi
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Identifikasi petani via NIK atau Kartu QR, verifikasi sisa kuota{" "}
          {ACTIVE_SEASON}, unggah bukti foto serah terima, dan cetak struk HET
          terkunci.
        </p>
      </div>

      {/* LANGKAH 1: Identifikasi Petani */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-xs font-extrabold text-white">
            1
          </span>
          <h2 className="text-base font-extrabold text-slate-900">
            Identifikasi Petani (NIK atau Scan QR)
          </h2>
        </div>

        <search>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              performLookup(query);
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <label htmlFor="kasir-farmer-query" className="sr-only">
                NIK 16 digit atau Token QR Petani
              </label>
              <input
                id="kasir-farmer-query"
                type="text"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ketik 16 digit NIK atau Token QR..."
                className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={lookupLoading}
                className="inline-flex h-12 flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                {lookupLoading ? "Mencari..." : "Cari Petani"}
              </button>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="inline-flex h-12 flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl border-2 border-emerald-700 bg-emerald-50 px-4 text-sm font-bold text-emerald-800 hover:bg-emerald-100"
              >
                <QrCode className="h-5 w-5" />
                Scan QR Petani
              </button>
            </div>
          </form>
        </search>

        {/* Pintasan demo petani */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Demo cepat:</span>
          {[
            { nik: "3509120101750001", name: "Slamet Riyadi" },
            { nik: "3509120506780003", name: "Ahmad Fauzi" },
            { nik: "3509121504900005", name: "Nurul Hidayah" },
          ].map((d) => (
            <button
              key={d.nik}
              type="button"
              onClick={() => {
                setQuery(d.nik);
                performLookup(d.nik);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              {d.name}
            </button>
          ))}
        </div>

        {lookupError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
            <span>{lookupError}</span>
          </div>
        )}

        {/* Profil Petani Ditemukan */}
        {farmerData && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Badge variant="emerald" className="mb-1.5">
                  <UserCheck className="h-3.5 w-3.5" />
                  Petani Terverifikasi · {farmerData.seasonYear}
                </Badge>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {farmerData.farmer.fullName}
                </h3>
                <p className="font-mono text-xs text-slate-600">
                  NIK: {farmerData.farmer.nik}
                </p>
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                  {farmerData.farmer.village}, {farmerData.farmer.district}
                </p>
                <p className="flex items-center gap-1.5">
                  <Sprout className="h-3.5 w-3.5 text-emerald-700" />
                  {farmerData.farmer.commodity} ({farmerData.farmer.landAreaHa} Ha)
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {farmerData.quotas.map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {q.fertilizerName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Alokasi {q.allocatedQty} · Ditebus {q.redeemedQty} · Stok
                      Kios: {q.kioskStockQty} sak
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="text-xs text-slate-500 block">Sisa Kuota</span>
                    <span
                      className={`text-lg font-extrabold ${
                        q.remainingQty > 0 ? "text-emerald-700" : "text-slate-400"
                      }`}
                    >
                      {q.remainingQty} sak
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* LANGKAH 2: Input Penebusan */}
      {farmerData && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-xs font-extrabold text-white">
              2
            </span>
            <h2 className="text-base font-extrabold text-slate-900">
              Form Penebusan Pupuk (Harga HET Terkunci)
            </h2>
          </div>

          {submitError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
            >
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitRedemption} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Pilih Pupuk */}
              <div>
                <label
                  htmlFor="tebus-fertilizer"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Jenis Pupuk Bersubsidi <span className="text-rose-600">*</span>
                </label>
                <select
                  id="tebus-fertilizer"
                  name="fertilizerId"
                  required
                  value={selectedFertId}
                  onChange={(e) => {
                    setSelectedFertId(e.target.value);
                    setQty(1);
                    setSubmitError(null);
                  }}
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                >
                  {farmerData.quotas.map((q) => (
                    <option key={q.fertilizerId} value={q.fertilizerId}>
                      {q.fertilizerName} (Sisa Kuota: {q.remainingQty} sak)
                    </option>
                  ))}
                </select>
              </div>

              {/* Input Jumlah Sak */}
              <div>
                <label
                  htmlFor="tebus-qty"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Jumlah Penebusan (Sak) <span className="text-rose-600">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah sak"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="tebus-qty"
                    name="qty"
                    type="number"
                    min={1}
                    max={Math.max(1, maxAllowedQty)}
                    required
                    value={qty}
                    onChange={(e) => {
                      const val = Number.parseInt(e.target.value, 10);
                      setQty(Number.isNaN(val) ? 1 : Math.max(1, val));
                    }}
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-center font-bold tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                  <button
                    type="button"
                    aria-label="Tambah jumlah sak"
                    onClick={() =>
                      setQty((prev) =>
                        maxAllowedQty > 0 ? Math.min(maxAllowedQty, prev + 1) : prev + 1
                      )
                    }
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                {selectedQuota && (
                  <p className="mt-1 text-xs text-slate-500">
                    Maksimal bisa ditebus sekarang:{" "}
                    <strong className="tabular-nums text-slate-800">
                      {maxAllowedQty} sak
                    </strong>{" "}
                    (Sisa kuota: {selectedQuota.remainingQty}, Stok kios:{" "}
                    {selectedQuota.kioskStockQty})
                  </p>
                )}
              </div>
            </div>

            {/* Kotak Harga HET Terkunci (Read-Only) & Total Otomatis */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div>
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
                  <Lock className="h-3.5 w-3.5 text-emerald-700" />
                  Harga HET Terkunci (Read-Only)
                </span>
                <div className="mt-1.5 flex h-11 items-center justify-between rounded-xl border border-emerald-200 bg-white/80 px-3.5 text-slate-700">
                  <span className="font-extrabold tabular-nums text-slate-900">
                    {selectedQuota ? formatRupiah(selectedQuota.hetPrice) : "—"}
                  </span>
                  <span className="text-xs text-slate-500">
                    / {selectedQuota?.unit ?? "Sak"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-emerald-800">
                  Harga ditetapkan otomatis oleh server sesuai HET pemerintah.
                </p>
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Total Pembayaran Petani
                </span>
                <div className="mt-1.5 flex h-11 items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5">
                  <span className="text-xs text-slate-500 tabular-nums">
                    {qty} sak &times;{" "}
                    {selectedQuota ? formatRupiah(selectedQuota.hetPrice) : "—"}
                  </span>
                  <span className="text-lg font-extrabold tabular-nums text-emerald-700">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Upload Foto Bukti Serah Terima */}
            <div>
              <label
                htmlFor="tebus-proof-photo"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Foto Bukti Serah Terima Bersama Petani{" "}
                <span className="text-rose-600">*</span>
              </label>
              <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                <input
                  id="tebus-proof-photo"
                  name="proofPhoto"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  capture="environment"
                  required
                  onChange={handlePhotoChange}
                  className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-700 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white hover:file:bg-emerald-800"
                />
                <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                  <Upload className="h-3.5 w-3.5" />
                  Wajib foto serah terima fisik (JPG/PNG/WEBP, maks 5 MB)
                </p>
                {photoPreview && (
                  <div className="mt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoPreview}
                      alt="Pratinjau bukti serah terima"
                      className="mx-auto max-h-52 rounded-xl border border-slate-200 object-contain"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitLoading || maxAllowedQty === 0}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
            >
              <CheckCircle2 className="h-5 w-5" />
              {submitLoading
                ? "Memproses Transaksi Atomik..."
                : `Konfirmasi Penebusan (${formatRupiah(totalPrice)})`}
            </button>
          </form>
        </section>
      )}

      {/* Modal QR Scanner */}
      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(token) => {
          setQuery(token);
          performLookup(token);
        }}
      />

      {/* Modal Struk Digital Resmi */}
      <DigitalReceiptModal
        open={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        receipt={receipt}
        remainingQuota={receiptRemainingQuota}
      />
    </div>
  );
}

"use client";

import { useState, useCallback } from "react";
import {
  Search,
  QrCode,
  Lock,
  Upload,
  AlertCircle,
  CheckCircle2,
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

  const [selectedFertId, setSelectedFertId] = useState("");
  const [qty, setQty] = useState(1);
  const [proofPhoto, setProofPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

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
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#1A1916]">
          Kasir penebusan pupuk bersubsidi
        </h1>
        <p className="mt-1 text-sm text-[#524E46]">
          Identifikasi petani via NIK atau Kartu QR, verifikasi sisa kuota{" "}
          <span className="font-mono text-xs text-[#1A1916]">{ACTIVE_SEASON}</span>,
          unggah foto serah terima, dan cetak struk HET terkunci.
        </p>
      </div>

      {/* Langkah 1: Identifikasi Petani */}
      <section className="rounded-xl border border-[#E4E0D8] bg-white p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-[#1A1916]">
            1. Identifikasi petani
          </h2>
          <span className="font-mono text-xs text-[#6E695E]">{ACTIVE_SEASON}</span>
        </div>

        <search>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              performLookup(query);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E695E]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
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
                placeholder="16 digit NIK atau token QR"
                className="h-12 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] pl-10 pr-4 font-mono text-sm text-[#1A1916] placeholder:font-sans placeholder:text-[#8A8478] focus:border-[#166534] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={lookupLoading}
                className="btn-press inline-flex h-12 flex-1 sm:flex-none items-center justify-center rounded-lg bg-[#166534] px-5 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
              >
                {lookupLoading ? "Mencari..." : "Cari petani"}
              </button>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="btn-press inline-flex h-12 flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg border border-[#166534]/35 bg-[#EEF5F0] px-4 text-sm font-medium text-[#14532D] hover:bg-[#E2EFE6] cursor-pointer"
              >
                <QrCode className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Scan QR
              </button>
            </div>
          </form>
        </search>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#6E695E]">
          <span>Contoh cepat:</span>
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
              className="btn-press rounded-md border border-[#E4E0D8] bg-[#F7F5F0] px-2.5 py-1 text-xs font-medium text-[#524E46] hover:border-[#166534]/30 hover:bg-[#EEF5F0] hover:text-[#14532D] cursor-pointer"
            >
              {d.name}
            </button>
          ))}
        </div>

        {lookupError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-3.5 text-sm text-[#991B1B]"
          >
            <AlertCircle
              className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{lookupError}</span>
          </div>
        )}

        {farmerData && (
          <div className="mt-5 rounded-xl border border-[#166534]/20 bg-[#EEF5F0]/55 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <Badge variant="emerald">Terverifikasi e-RDKK</Badge>
                  <span className="font-mono text-xs text-[#524E46]">
                    {farmerData.farmer.nik}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-[#1A1916]">
                  {farmerData.farmer.fullName}
                </h3>
              </div>
              <div className="text-xs text-[#524E46] space-y-1">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#166534]" strokeWidth={1.5} aria-hidden="true" />
                  {farmerData.farmer.village}, {farmerData.farmer.district}
                </p>
                <p className="flex items-center gap-1.5">
                  <Sprout className="h-3.5 w-3.5 text-[#166534]" strokeWidth={1.5} aria-hidden="true" />
                  {farmerData.farmer.commodity} ({farmerData.farmer.landAreaHa} Ha)
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {farmerData.quotas.map((q) => (
                <div
                  key={q.id}
                  className="rounded-lg border border-[#E4E0D8] bg-white p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1A1916]">
                      {q.fertilizerName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6E695E] tabular-nums">
                      Alokasi {q.allocatedQty} · Ditebus {q.redeemedQty} · Stok kios {q.kioskStockQty} sak
                    </p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <span className="text-xs text-[#6E695E] block">Sisa</span>
                    <span
                      className={`text-lg font-semibold ${
                        q.remainingQty > 0 ? "text-[#166534]" : "text-[#6E695E]"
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

      {/* Langkah 2: Input Penebusan */}
      {farmerData && (
        <section className="rounded-xl border border-[#E4E0D8] bg-white p-6">
          <h2 className="text-base font-semibold text-[#1A1916] mb-5">
            2. Input penebusan pupuk
          </h2>

          {submitError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-3.5 text-sm text-[#991B1B]"
            >
              <AlertCircle
                className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitRedemption} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="tebus-fertilizer"
                  className="block text-sm font-medium text-[#1A1916] mb-1.5"
                >
                  Jenis pupuk bersubsidi <span className="text-[#B91C1C]">*</span>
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
                  className="h-12 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3.5 text-sm text-[#1A1916] focus:border-[#166534] focus:bg-white focus:outline-none"
                >
                  {farmerData.quotas.map((q) => (
                    <option key={q.fertilizerId} value={q.fertilizerId}>
                      {q.fertilizerName} (Sisa: {q.remainingQty} sak)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tebus-qty"
                  className="block text-sm font-medium text-[#1A1916] mb-1.5"
                >
                  Jumlah penebusan (sak) <span className="text-[#B91C1C]">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah sak"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="btn-press inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#D6D1C6] bg-white text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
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
                    className="h-12 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-4 text-center font-semibold tabular-nums text-[#1A1916] focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Tambah jumlah sak"
                    onClick={() =>
                      setQty((prev) =>
                        maxAllowedQty > 0 ? Math.min(maxAllowedQty, prev + 1) : prev + 1
                      )
                    }
                    className="btn-press inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#D6D1C6] bg-white text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
                {selectedQuota && (
                  <p className="mt-1.5 text-xs text-[#6E695E]">
                    Maksimal ditebus sekarang:{" "}
                    <strong className="font-semibold tabular-nums text-[#1A1916]">
                      {maxAllowedQty} sak
                    </strong>{" "}
                    (kuota {selectedQuota.remainingQty}, stok kios {selectedQuota.kioskStockQty})
                  </p>
                )}
              </div>
            </div>

            {/* Kotak Harga HET Terkunci & Total */}
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#166534]/15 rounded-xl border border-[#166534]/25 bg-[#EEF5F0]/60 overflow-hidden">
              <div className="p-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D]">
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Harga HET terkunci (read-only)
                </span>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-xl font-semibold tabular-nums text-[#1A1916]">
                    {selectedQuota ? formatRupiah(selectedQuota.hetPrice) : "—"}
                  </span>
                  <span className="text-xs text-[#524E46]">
                    / {selectedQuota?.unit ?? "Sak"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#524E46]">
                  Ditetapkan server sesuai HET resmi pemerintah.
                </p>
              </div>

              <div className="p-4 bg-white/80">
                <span className="text-xs font-medium text-[#524E46]">
                  Total pembayaran petani
                </span>
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <span className="text-xs text-[#6E695E] tabular-nums">
                    {qty} sak &times;{" "}
                    {selectedQuota ? formatRupiah(selectedQuota.hetPrice) : "—"}
                  </span>
                  <span className="text-2xl font-semibold tabular-nums text-[#166534]">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Upload Foto Bukti Serah Terima */}
            <div>
              <label
                htmlFor="tebus-proof-photo"
                className="block text-sm font-medium text-[#1A1916] mb-1.5"
              >
                Foto bukti serah terima bersama petani{" "}
                <span className="text-[#B91C1C]">*</span>
              </label>
              <div className="rounded-lg border border-dashed border-[#C7C1B5] bg-[#F7F5F0] p-5">
                <input
                  id="tebus-proof-photo"
                  name="proofPhoto"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  capture="environment"
                  required
                  onChange={handlePhotoChange}
                  className="block w-full text-sm text-[#524E46] file:mr-4 file:rounded-lg file:border file:border-[#D6D1C6] file:bg-white file:px-4 file:py-2 file:text-xs file:font-medium file:text-[#1A1916] hover:file:bg-[#EFECE4] file:cursor-pointer"
                />
                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#6E695E]">
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  Wajib foto serah terima fisik (JPG/PNG/WEBP, maks 5 MB).
                </p>
                {photoPreview && (
                  <div className="mt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoPreview}
                      alt="Pratinjau bukti serah terima"
                      className="max-h-52 rounded-lg border border-[#E4E0D8] bg-white object-contain"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitLoading || maxAllowedQty === 0}
              className="btn-press flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#166534] px-6 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              {submitLoading
                ? "Memproses transaksi..."
                : `Konfirmasi penebusan (${formatRupiah(totalPrice)})`}
            </button>
          </form>
        </section>
      )}

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(token) => {
          setQuery(token);
          performLookup(token);
        }}
      />

      <DigitalReceiptModal
        open={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        receipt={receipt}
        remainingQuota={receiptRemainingQuota}
      />
    </div>
  );
}

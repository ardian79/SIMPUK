"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Upload,
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  FileSearch,
  Megaphone,
} from "lucide-react";

interface KioskOption {
  id: string;
  name: string;
  village: string;
}

const CATEGORIES = [
  {
    value: "OVER_HET",
    label: "Penjualan di Atas HET",
    desc: "Pupuk dijual lebih mahal dari harga HET resmi pemerintah.",
  },
  {
    value: "HOARDING",
    label: "Penimbunan Pupuk",
    desc: "Stok disembunyikan atau dialihkan ke pihak tidak berhak.",
  },
  {
    value: "FAKE_DATA",
    label: "Manipulasi Data Penerima",
    desc: "Pemalsuan nama penerima atau pemotongan kuota e-RDKK.",
  },
  {
    value: "OTHER",
    label: "Pelanggaran Lainnya",
    desc: "Bentuk kecurangan distribusi pupuk bersubsidi lainnya.",
  },
] as const;

export default function LaporPage() {
  const [kiosks, setKiosks] = useState<KioskOption[]>([]);
  const [kioskId, setKioskId] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [category, setCategory] = useState<string>("OVER_HET");
  const [description, setDescription] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketCode, setTicketCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/public/info")
      .then((res) => res.json())
      .then((data) => setKiosks(data.kiosks ?? []))
      .catch(() => {});
  }, []);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setPhotoFile(file);
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
    if (file) {
      setPhotoPreview(URL.createObjectURL(file));
    } else {
      setPhotoPreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (locationDetail.trim().length < 5) {
      setError("Detail lokasi kejadian wajib diisi minimal 5 karakter.");
      return;
    }
    if (description.trim().length < 20) {
      setError("Kronologi pelanggaran wajib diisi minimal 20 karakter.");
      return;
    }
    if (!photoFile) {
      setError("Foto bukti pelanggaran wajib diunggah (JPG/PNG/WEBP, maks 5 MB).");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      if (kioskId) formData.append("kioskId", kioskId);
      formData.append("locationDetail", locationDetail.trim());
      formData.append("category", category);
      formData.append("description", description.trim());
      formData.append("evidencePhoto", photoFile);

      const res = await fetch("/api/public/reports", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Gagal mengirim laporan.");
      } else {
        setTicketCode(data.ticketCode);
      }
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyTicket = async () => {
    if (!ticketCode) return;
    try {
      await navigator.clipboard.writeText(ticketCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  if (ticketCode) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Laporan Anonim Berhasil Dikirim
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Terima kasih telah ikut mengawasi distribusi pupuk bersubsidi.
            Identitas Anda tidak dicatat oleh sistem.
          </p>

          <div className="mt-6 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/70 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              Kode Tiket Laporan Anda
            </p>
            <p className="mt-2 font-mono text-3xl font-extrabold tracking-widest text-emerald-900">
              {ticketCode}
            </p>
            <button
              type="button"
              onClick={copyTicket}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Kode Tiket Disalin!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Salin Kode Tiket
                </>
              )}
            </button>
          </div>

          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-xs text-amber-900">
            <strong>Penting — Simpan Kode Tiket Ini:</strong> Karena sistem
            tidak menyimpan nama, email, ataupun nomor HP Anda, kode tiket di
            atas adalah satu-satunya cara untuk memantau status tindak lanjut
            laporan Anda.
          </div>

          <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href={`/lacak?ticket=${encodeURIComponent(ticketCode)}`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white hover:bg-slate-800"
            >
              <FileSearch className="h-4 w-4" />
              Lacak Status Tiket Ini
            </Link>
            <button
              type="button"
              onClick={() => {
                setTicketCode(null);
                setKioskId("");
                setLocationDetail("");
                setDescription("");
                setPhotoFile(null);
                setPhotoPreview(null);
              }}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Buat Laporan Baru
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800 mb-3">
          <Megaphone className="h-3.5 w-3.5" />
          Kanal Whistleblowing Anonim SIMPUK
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Laporkan Pelanggaran Pupuk Bersubsidi
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Laporkan penjualan di atas HET, penimbunan, atau manipulasi kuota
          petani secara aman langsung ke Dinas Pertanian Kabupaten Jember.
        </p>
      </div>

      {/* Jaminan Privasi */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
        <div>
          <strong className="font-bold">Jaminan 100% Anonimitas:</strong> Formulir
          ini tidak meminta dan tidak menyimpan nama, NIK, nomor telepon, maupun
          email pelapor di database.
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Pilihan Kios (Opsional) */}
          <div>
            <label
              htmlFor="report-kiosk"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Kios Terlapor (Opsional)
            </label>
            <select
              id="report-kiosk"
              name="kioskId"
              value={kioskId}
              onChange={(e) => setKioskId(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              <option value="">Oknum Luar Kios / Tidak Diketahui</option>
              {kiosks.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name} — {k.village}
                </option>
              ))}
            </select>
          </div>

          {/* Detail Lokasi */}
          <div>
            <label
              htmlFor="report-location"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Detail Lokasi Kejadian <span className="text-rose-600">*</span>
            </label>
            <input
              id="report-location"
              name="locationDetail"
              type="text"
              required
              minLength={5}
              maxLength={200}
              value={locationDetail}
              onChange={(e) => setLocationDetail(e.target.value)}
              placeholder="Contoh: Dusun Krajan, Desa Silo (dekat pertigaan pasar)"
              aria-describedby="location-help"
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <p id="location-help" className="mt-1 text-xs text-slate-500">
              Minimal 5 karakter, maksimal 200 karakter.
            </p>
          </div>

          {/* Kategori Pelanggaran (4 exclusive options -> radio fieldset per modern-web-guidance) */}
          <fieldset>
            <legend className="block text-sm font-semibold text-slate-800 mb-2">
              Kategori Pelanggaran <span className="text-rose-600">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CATEGORIES.map((cat) => {
                const selected = category === cat.value;
                return (
                  <label
                    key={cat.value}
                    htmlFor={`cat-${cat.value}`}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition ${
                      selected
                        ? "border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <input
                      id={`cat-${cat.value}`}
                      type="radio"
                      name="category"
                      value={cat.value}
                      checked={selected}
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-1 h-4 w-4 accent-emerald-700"
                    />
                    <span className="block">
                      <span className="block text-sm font-bold text-slate-900">
                        {cat.label}
                      </span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        {cat.desc}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Kronologi */}
          <div>
            <label
              htmlFor="report-description"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Kronologi &amp; Detail Pelanggaran{" "}
              <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="report-description"
              name="description"
              required
              minLength={20}
              maxLength={1000}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kronologi kejadian, jenis pupuk, harga yang diminta (jika di atas HET), serta waktu kejadian..."
              aria-describedby="desc-help"
              className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <div
              id="desc-help"
              className="mt-1 flex justify-between text-xs text-slate-500"
            >
              <span>Minimal 20 karakter. Jangan cantumkan identitas pribadi Anda.</span>
              <span className="tabular-nums">{description.length}/1000</span>
            </div>
          </div>

          {/* Upload Bukti Foto */}
          <div>
            <label
              htmlFor="report-photo"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Foto Bukti Pelanggaran <span className="text-rose-600">*</span>
            </label>
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center">
              <input
                id="report-photo"
                name="evidencePhoto"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                required
                onChange={handlePhotoChange}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-700 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white hover:file:bg-emerald-800"
              />
              <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <Upload className="h-3.5 w-3.5" />
                Format JPG, JPEG, PNG, atau WEBP (maksimal 5 MB)
              </p>

              {photoPreview && (
                <div className="mt-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreview}
                    alt="Pratinjau foto bukti pelanggaran"
                    className="mx-auto max-h-56 rounded-xl border border-slate-200 object-contain"
                  />
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:opacity-60"
          >
            <Megaphone className="h-4 w-4" />
            {submitting ? "Mengirim Laporan Anonim..." : "Kirim Laporan Anonim"}
          </button>
        </form>
      </div>
    </div>
  );
}

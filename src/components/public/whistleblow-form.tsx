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
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { CustomSelect } from "@/components/ui/custom-select";

interface KioskOption {
  id: string;
  name: string;
  village: string;
}

const CATEGORIES = [
  {
    value: "OVER_HET",
    label: "Penjualan Di Atas HET",
    desc: "Pupuk dijual melebihi harga HET resmi pemerintah.",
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

interface WhistleblowFormProps {
  onTrackTicket?: (ticketCode: string) => void;
  standalone?: boolean;
}

export function WhistleblowForm({
  onTrackTicket,
  standalone = false,
}: WhistleblowFormProps) {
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

  return (
    <section
      id="lapor"
      className={`scroll-mt-16 border-b border-[#E4E0D8] bg-[#F7F5F0] ${
        standalone ? "pt-28 pb-20" : "py-20 sm:py-24"
      }`}
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#1A1916]">
              Lapor Pelanggaran Anonim
            </h2>
            <p className="mt-2.5 mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-[#524E46]">
              Laporkan penjualan pupuk di atas HET, penimbunan, atau manipulasi
              kuota secara aman langsung ke Dinas Pertanian.
            </p>
          </div>
        </Reveal>

        {/* Ringkasan Jaminan & Alur Horizontal */}
        <Reveal delayMs={40}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <div className="rounded-xl border border-[#166534]/20 bg-[#EEF5F0]/75 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#14532D]">
                <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                Anonimitas Penuh
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#14532D]/90">
                Tidak meminta nama, NIK, nomor telepon, ataupun email pelapor.
              </p>
            </div>

            <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1916]">
                <Upload className="h-4 w-4 shrink-0 text-[#166534]" strokeWidth={1.75} aria-hidden="true" />
                Lampirkan Bukti Foto
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#524E46]">
                Unggah foto bukti kejadian berformat JPG, PNG, atau WEBP maks 5 MB.
              </p>
            </div>

            <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1916]">
                <FileSearch className="h-4 w-4 shrink-0 text-[#166534]" strokeWidth={1.75} aria-hidden="true" />
                Pantau Kode Tiket
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#524E46]">
                Simpan kode tiket unik untuk melacak progres verifikasi Dinas.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Form atau Konfirmasi Tiket */}
        <Reveal delayMs={80}>
          {ticketCode ? (
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-8 text-center animate-hero-rise">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF5F0] text-[#166534] mb-4">
                <CheckCircle2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold tracking-[-0.015em] text-[#1A1916]">
                Laporan Anonim Tercatat
              </h3>
              <p className="mt-2 text-sm text-[#524E46]">
                Identitas Anda tidak disimpan. Gunakan kode tiket berikut
                untuk memantau tindak lanjut laporan.
              </p>

              <div className="mt-6 rounded-xl border border-[#166534]/25 bg-[#EEF5F0]/60 p-6">
                <p className="text-xs font-medium text-[#14532D]">
                  Kode Tiket Laporan
                </p>
                <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold tracking-wider text-[#14532D]">
                  {ticketCode}
                </p>
                <button
                  type="button"
                  onClick={copyTicket}
                  className="btn-press mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      Kode Tiket Disalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      Salin Kode Tiket
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5 rounded-lg border border-[#92400E]/20 bg-[#FDF6E7] p-4 text-left text-xs text-[#92400E] leading-relaxed">
                <strong>Simpan kode tiket ini.</strong> Kode tiket adalah
                satu-satunya cara melacak status laporan karena sistem tidak
                menyimpan identitas pelapor.
              </div>

              <div className="mt-6 flex flex-col sm:flex-row justify-center gap-2.5">
                {onTrackTicket ? (
                  <button
                    type="button"
                    onClick={() => onTrackTicket(ticketCode)}
                    className="btn-press inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#1A1916] px-5 text-sm font-medium text-white hover:bg-[#33302A] cursor-pointer"
                  >
                    <FileSearch className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Lacak Status Tiket
                  </button>
                ) : (
                  <Link
                    href={`/lacak?ticket=${encodeURIComponent(ticketCode)}`}
                    className="btn-press inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#1A1916] px-5 text-sm font-medium text-white hover:bg-[#33302A]"
                  >
                    <FileSearch className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Lacak Status Tiket
                  </Link>
                )}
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
                  className="btn-press inline-flex h-11 items-center justify-center rounded-lg border border-[#D6D1C6] bg-white px-5 text-sm font-medium text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
                >
                  Buat Laporan Baru
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-6 sm:p-8 card-lift">
              {error && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-2.5 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-4 text-sm text-[#991B1B]"
                >
                  <AlertCircle
                    className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="report-kiosk"
                      className="block text-sm font-medium text-[#1A1916] mb-1.5"
                    >
                      Kios Terlapor (Opsional)
                    </label>
                    <CustomSelect
                      id="report-kiosk"
                      name="kioskId"
                      ariaLabel="Kios Terlapor"
                      size="lg"
                      surface="warm"
                      value={kioskId}
                      onChange={setKioskId}
                      options={[
                        { value: "", label: "Oknum luar kios / tidak diketahui" },
                        ...kiosks.map((k) => ({
                          value: k.id,
                          label: `${k.name} — ${k.village}`,
                        })),
                      ]}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="report-location"
                      className="block text-sm font-medium text-[#1A1916] mb-1.5"
                    >
                      Detail Lokasi Kejadian <span className="text-[#B91C1C]">*</span>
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
                      placeholder="Tuliskan dusun, desa, atau patokan lokasi"
                      aria-describedby="location-help"
                      className="h-12 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3.5 text-sm text-[#1A1916] placeholder:text-[#8A8478] focus:border-[#166534] focus:bg-white focus:outline-none"
                    />
                    <p id="location-help" className="mt-1.5 text-xs text-[#6E695E]">
                      Minimal 5 karakter, maksimal 200 karakter.
                    </p>
                  </div>
                </div>

                <fieldset>
                  <legend className="block text-sm font-medium text-[#1A1916] mb-2">
                    Kategori Pelanggaran <span className="text-[#B91C1C]">*</span>
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CATEGORIES.map((cat) => {
                      const selected = category === cat.value;
                      return (
                        <label
                          key={cat.value}
                          htmlFor={`cat-${cat.value}`}
                          className={`flex items-start gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                            selected
                              ? "border-[#166534] bg-[#EEF5F0]/60"
                              : "border-[#E4E0D8] bg-white hover:border-[#C7C1B5]"
                          }`}
                        >
                          <input
                            id={`cat-${cat.value}`}
                            type="radio"
                            name="category"
                            value={cat.value}
                            checked={selected}
                            onChange={(e) => setCategory(e.target.value)}
                            className="mt-0.5 h-4 w-4 accent-[#166534]"
                          />
                          <span className="block">
                            <span className="block text-sm font-medium text-[#1A1916]">
                              {cat.label}
                            </span>
                            <span className="block text-xs text-[#6E695E] mt-0.5 leading-relaxed">
                              {cat.desc}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label
                    htmlFor="report-description"
                    className="block text-sm font-medium text-[#1A1916] mb-1.5"
                  >
                    Kronologi Pelanggaran <span className="text-[#B91C1C]">*</span>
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
                    placeholder="Jelaskan jenis pupuk, harga yang diminta, serta waktu kejadian"
                    aria-describedby="desc-help"
                    className="w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] p-3.5 text-sm text-[#1A1916] placeholder:text-[#8A8478] focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                  <div
                    id="desc-help"
                    className="mt-1.5 flex justify-between text-xs text-[#6E695E]"
                  >
                    <span>Minimal 20 karakter. Jangan cantumkan data pribadi Anda.</span>
                    <span className="font-mono tabular-nums">{description.length}/1000</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="report-photo"
                    className="block text-sm font-medium text-[#1A1916] mb-1.5"
                  >
                    Foto Bukti Pelanggaran <span className="text-[#B91C1C]">*</span>
                  </label>
                  <div className="rounded-lg border border-dashed border-[#C7C1B5] bg-[#F7F5F0] p-5">
                    <input
                      id="report-photo"
                      name="evidencePhoto"
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      required
                      onChange={handlePhotoChange}
                      className="block w-full text-sm text-[#524E46] file:mr-4 file:rounded-lg file:border file:border-[#D6D1C6] file:bg-white file:px-4 file:py-2 file:text-xs file:font-medium file:text-[#1A1916] hover:file:bg-[#EFECE4] file:cursor-pointer"
                    />
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#6E695E]">
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      Format JPG, JPEG, PNG, atau WEBP, maksimal 5 MB.
                    </p>

                    {photoPreview && (
                      <div className="mt-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photoPreview}
                          alt="Pratinjau foto bukti pelanggaran"
                          className="max-h-56 rounded-lg border border-[#E4E0D8] object-contain bg-white"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-press flex h-12 w-full items-center justify-center rounded-lg bg-[#B91C1C] px-6 text-sm font-medium text-white hover:bg-[#991B1B] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Mengirim Laporan..." : "Kirim Laporan Anonim"}
                </button>
              </form>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

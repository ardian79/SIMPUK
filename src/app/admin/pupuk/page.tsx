"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, AlertCircle, Lock, Info } from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { formatDateTimeWIB, formatRupiah } from "@/lib/format";

interface FertilizerRow {
  id: string;
  code: string;
  name: string;
  hetPrice: number;
  unit: string;
  updatedAt: string;
}

export default function AdminPupukPage() {
  const [fertilizers, setFertilizers] = useState<FertilizerRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FertilizerRow | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [hetPrice, setHetPrice] = useState("112500");
  const [unit, setUnit] = useState("Sak (50kg)");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/fertilizers", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setFertilizers(data.fertilizers ?? []);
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

  const openCreate = () => {
    setEditing(null);
    setCode("");
    setName("");
    setHetPrice("112500");
    setUnit("Sak (50kg)");
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (f: FertilizerRow) => {
    setEditing(f);
    setCode(f.code);
    setName(f.name);
    setHetPrice(String(f.hetPrice));
    setUnit(f.unit);
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = editing
        ? { id: editing.id, name, hetPrice: Number(hetPrice), unit }
        : { code, name, hetPrice: Number(hetPrice), unit };

      const res = await fetch("/api/admin/fertilizers", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan data pupuk.");
      } else {
        setModalOpen(false);
        await loadData();
      }
    } catch {
      setError("Terjadi gangguan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#1A1916]">
            Master pupuk dan harga HET resmi
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Atur daftar jenis pupuk bersubsidi dan Harga Eceran Tertinggi yang dikunci otomatis di kasir kios.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-press inline-flex h-10 items-center gap-2 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Tambah jenis pupuk
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-[#166534]/20 bg-[#EEF5F0]/70 p-4 text-xs text-[#14532D] leading-relaxed">
        <Info className="h-4 w-4 shrink-0 text-[#166534] mt-0.5" strokeWidth={1.75} aria-hidden="true" />
        <span>
          <strong>Integritas riwayat:</strong> Perubahan harga HET hanya berlaku
          untuk transaksi penebusan baru. Seluruh transaksi sebelumnya tetap
          menyimpan snapshot harga HET saat transaksi tercatat.
        </span>
      </div>

      <TableWrapper label="Daftar Master Pupuk dan Harga HET">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
            <tr>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Kode</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Nama pupuk</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Satuan</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">HET terkunci</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Diperbarui (WIB)</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E0D8] bg-white">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#6E695E]">
                  Memuat data pupuk...
                </td>
              </tr>
            ) : (
              fertilizers.map((f) => (
                <tr key={f.id} className="hover:bg-[#F7F5F0]/60">
                  <td className="px-4 py-4">
                    <Badge variant="emerald" className="font-mono">{f.code}</Badge>
                  </td>
                  <td className="px-4 py-4 font-medium text-[#1A1916]">
                    {f.name}
                  </td>
                  <td className="px-4 py-4 text-[#524E46]">{f.unit}</td>
                  <td className="px-4 py-4 text-right font-semibold tabular-nums text-[#166534] whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      {formatRupiah(f.hetPrice)}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-[#6E695E]">
                    {formatDateTimeWIB(f.updatedAt)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(f)}
                      className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-3 text-xs font-medium text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#524E46]" strokeWidth={1.5} aria-hidden="true" />
                      Ubah HET
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableWrapper>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit pupuk dan HET (${editing.code})` : "Tambah jenis pupuk"}
        maxWidthClass="max-w-md"
      >
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-3.5 text-sm text-[#991B1B]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="fert-code" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Kode pupuk *
            </label>
            <input
              id="fert-code"
              type="text"
              required
              disabled={Boolean(editing)}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="UREA / NPK / ORGANIK"
              className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 font-mono text-sm disabled:bg-[#EFECE4]"
            />
          </div>

          <div>
            <label htmlFor="fert-name" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Nama pupuk bersubsidi *
            </label>
            <input
              id="fert-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Pupuk Urea Subsidi"
              className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="fert-het" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Harga HET resmi (Rupiah per sak) *
            </label>
            <input
              id="fert-het"
              type="number"
              min={1000}
              step={500}
              required
              value={hetPrice}
              onChange={(e) => setHetPrice(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 font-semibold tabular-nums text-sm"
            />
          </div>

          <div>
            <label htmlFor="fert-unit" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Satuan *
            </label>
            <input
              id="fert-unit"
              type="text"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E0D8]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-press h-10 rounded-lg border border-[#D6D1C6] bg-white px-4 text-sm font-medium text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-press h-10 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Menyimpan..." : "Simpan HET"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

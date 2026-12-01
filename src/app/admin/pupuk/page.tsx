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
  const [hetPrice, setHetPrice] = useState("2250");
  const [unit, setUnit] = useState("kg");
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
    setHetPrice("2250");
    setUnit("kg");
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
            Master Pupuk &amp; Harga HET Resmi
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Atur daftar jenis pupuk bersubsidi dan Harga Eceran Tertinggi per kg yang dikunci otomatis.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-press inline-flex h-10 items-center gap-2 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Tambah Jenis Pupuk
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-[#166534]/20 bg-[#EEF5F0]/70 p-4 text-xs text-[#14532D] leading-relaxed">
        <Info className="h-4 w-4 shrink-0 text-[#166534] mt-0.5" strokeWidth={1.75} aria-hidden="true" />
        <span>
          <strong>Integritas Riwayat:</strong> Perubahan harga HET hanya berlaku
          untuk transaksi penebusan baru dan tidak mengubah riwayat transaksi lama.
        </span>
      </div>

      <TableWrapper label="Daftar Master Pupuk dan Harga HET">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
            <tr>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-left">Kode</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Nama Pupuk</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Satuan</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">HET Terkunci</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Diperbarui</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Aksi</th>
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
                <tr key={f.id} className="hover:bg-[#F7F5F0]/60 transition-colors">
                  <td className="px-4 py-3.5 text-left">
                    <Badge variant="emerald" className="font-mono">{f.code}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-center font-medium text-[#1A1916] whitespace-nowrap">
                    {f.name}
                  </td>
                  <td className="px-4 py-3.5 text-center text-xs text-[#524E46]">{f.unit}</td>
                  <td className="px-4 py-3.5 text-center font-semibold tabular-nums text-[#166534] whitespace-nowrap">
                    <span className="inline-flex items-center justify-center gap-1.5">
                      <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      {formatRupiah(f.hetPrice)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-center text-xs text-[#6E695E] whitespace-nowrap">
                    {formatDateTimeWIB(f.updatedAt)}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <button
                      type="button"
                      onClick={() => openEdit(f)}
                      title="Ubah Harga HET"
                      aria-label={`Edit ${f.name}`}
                      className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6D1C6] bg-white text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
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
        title={editing ? `Edit Pupuk & HET (${editing.code})` : "Tambah Jenis Pupuk"}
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
              Kode Pupuk *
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
              Nama Pupuk Bersubsidi *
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
              Harga HET Resmi (Rupiah per kg) *
            </label>
            <input
              id="fert-het"
              type="number"
              min={100}
              step={50}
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

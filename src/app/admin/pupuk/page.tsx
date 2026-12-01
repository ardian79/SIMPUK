"use client";

import { useEffect, useState } from "react";
import { Tag, Plus, Pencil, AlertCircle, Lock, Info } from "lucide-react";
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Master Pupuk &amp; Harga HET Resmi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Atur daftar jenis pupuk bersubsidi dan Harga Eceran Tertinggi (HET)
            yang dikunci otomatis di seluruh kasir kios.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          Tambah Jenis Pupuk
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
        <Info className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
        <span>
          <strong>Integritas Riwayat:</strong> Perubahan harga HET hanya berlaku
          untuk transaksi penebusan <strong>baru</strong>. Seluruh riwayat
          transaksi lama tetap mempertahankan snapshot harga HET saat transaksi
          terjadi.
        </span>
      </div>

      <TableWrapper label="Daftar Master Pupuk dan Harga HET">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3 border-b border-slate-200">Kode</th>
              <th className="px-4 py-3 border-b border-slate-200">Nama Pupuk</th>
              <th className="px-4 py-3 border-b border-slate-200">Satuan</th>
              <th className="px-4 py-3 border-b border-slate-200 text-right">
                HET Terkunci
              </th>
              <th className="px-4 py-3 border-b border-slate-200">
                Diperbarui (WIB)
              </th>
              <th className="px-4 py-3 border-b border-slate-200 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Memuat data pupuk...
                </td>
              </tr>
            ) : (
              fertilizers.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-4">
                    <Badge variant="emerald">{f.code}</Badge>
                  </td>
                  <td className="px-4 py-4 font-bold text-slate-900">
                    <span className="inline-flex items-center gap-2">
                      <Tag className="h-4 w-4 text-emerald-700" />
                      {f.name}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{f.unit}</td>
                  <td className="px-4 py-4 text-right font-extrabold tabular-nums text-emerald-700">
                    <span className="inline-flex items-center gap-1">
                      <Lock className="h-3.5 w-3.5" />
                      {formatRupiah(f.hetPrice)}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-500">
                    {formatDateTimeWIB(f.updatedAt)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(f)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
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
        title={editing ? `Edit Pupuk & HET (${editing.code})` : "Tambah Jenis Pupuk"}
        maxWidthClass="max-w-md"
      >
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="fert-code" className="block text-xs font-bold text-slate-700 mb-1">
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
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm disabled:bg-slate-100"
            />
          </div>

          <div>
            <label htmlFor="fert-name" className="block text-xs font-bold text-slate-700 mb-1">
              Nama Pupuk Bersubsidi *
            </label>
            <input
              id="fert-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Pupuk Urea Subsidi"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="fert-het" className="block text-xs font-bold text-slate-700 mb-1">
              Harga HET Resmi (Rupiah per Sak) *
            </label>
            <input
              id="fert-het"
              type="number"
              min={1000}
              step={500}
              required
              value={hetPrice}
              onChange={(e) => setHetPrice(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-bold tabular-nums text-sm"
            />
          </div>

          <div>
            <label htmlFor="fert-unit" className="block text-xs font-bold text-slate-700 mb-1">
              Satuan *
            </label>
            <input
              id="fert-unit"
              type="text"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-11 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Simpan HET"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Search,
  UserPlus,
  Pencil,
  AlertCircle,
  MapPin,
} from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ACTIVE_SEASON } from "@/lib/format";

interface FertilizerRef {
  id: string;
  code: string;
  name: string;
  unit: string;
}

interface FarmerRow {
  id: string;
  nik: string;
  qrToken: string;
  fullName: string;
  village: string;
  district: string;
  landAreaHa: number;
  commodity: string;
  quotas: Array<{
    id: string;
    fertilizerId: string;
    allocatedQty: number;
    redeemedQty: number;
    fertilizer: { id: string; code: string; name: string };
  }>;
}

export default function AdminPetaniPage() {
  const [farmers, setFarmers] = useState<FarmerRow[]>([]);
  const [fertilizers, setFertilizers] = useState<FertilizerRef[]>([]);
  const [villages, setVillages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [villageFilter, setVillageFilter] = useState("");

  // Modal Form state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarmer, setEditingFarmer] = useState<FarmerRow | null>(null);
  const [nik, setNik] = useState("");
  const [fullName, setFullName] = useState("");
  const [village, setVillage] = useState("Desa Silo");
  const [district, setDistrict] = useState("Kec. Silo");
  const [landAreaHa, setLandAreaHa] = useState("1.0");
  const [commodity, setCommodity] = useState("Padi");
  const [quotaInputs, setQuotaInputs] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadFarmers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (villageFilter) params.set("village", villageFilter);

      const res = await fetch(`/api/admin/farmers?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setFarmers(data.farmers ?? []);
        setFertilizers(data.fertilizers ?? []);
        setVillages(data.villages ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [search, villageFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadFarmers();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadFarmers]);

  const openCreateModal = () => {
    setEditingFarmer(null);
    setNik("");
    setFullName("");
    setVillage("Desa Silo");
    setDistrict("Kec. Silo");
    setLandAreaHa("1.0");
    setCommodity("Padi");
    const initialQuotas: Record<string, number> = {};
    fertilizers.forEach((f) => {
      initialQuotas[f.id] = 4;
    });
    setQuotaInputs(initialQuotas);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (farmer: FarmerRow) => {
    setEditingFarmer(farmer);
    setNik(farmer.nik);
    setFullName(farmer.fullName);
    setVillage(farmer.village);
    setDistrict(farmer.district);
    setLandAreaHa(String(farmer.landAreaHa));
    setCommodity(farmer.commodity);
    const map: Record<string, number> = {};
    fertilizers.forEach((f) => {
      const existing = farmer.quotas.find((q) => q.fertilizerId === f.id);
      map[f.id] = existing?.allocatedQty ?? 0;
    });
    setQuotaInputs(map);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      const quotas = fertilizers.map((f) => ({
        fertilizerId: f.id,
        allocatedQty: Number(quotaInputs[f.id] ?? 0),
      }));

      const payload = editingFarmer
        ? {
            id: editingFarmer.id,
            fullName,
            village,
            district,
            landAreaHa: Number(landAreaHa),
            commodity,
            quotas,
          }
        : {
            nik,
            fullName,
            village,
            district,
            landAreaHa: Number(landAreaHa),
            commodity,
            quotas,
          };

      const res = await fetch("/api/admin/farmers", {
        method: editingFarmer ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error ?? "Gagal menyimpan data petani.");
      } else {
        setModalOpen(false);
        await loadFarmers();
      }
    } catch {
      setFormError("Terjadi gangguan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Master Petani (e-RDKK) &amp; Kuota
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola data penerima pupuk bersubsidi dan alokasi kuota musim tanam{" "}
            <strong>{ACTIVE_SEASON}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
        >
          <UserPlus className="h-4 w-4" />
          Tambah Petani e-RDKK
        </button>
      </div>

      {/* Filter & Search */}
      <search>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="admin-farmer-search" className="sr-only">
              Cari NIK atau nama petani
            </label>
            <input
              id="admin-farmer-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari 16 digit NIK atau nama petani..."
              className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>
          <select
            aria-label="Filter desa"
            value={villageFilter}
            onChange={(e) => setVillageFilter(e.target.value)}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          >
            <option value="">Semua Desa</option>
            {villages.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </search>

      {/* Tabel Petani */}
      <TableWrapper label="Daftar Master Petani e-RDKK">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3 border-b border-slate-200">Petani &amp; NIK</th>
              <th className="px-4 py-3 border-b border-slate-200">Wilayah &amp; Lahan</th>
              {fertilizers.map((f) => (
                <th
                  key={f.id}
                  className="px-4 py-3 border-b border-slate-200 text-right"
                >
                  Kuota {f.code}
                </th>
              ))}
              <th className="px-4 py-3 border-b border-slate-200 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {loading ? (
              <tr>
                <td
                  colSpan={fertilizers.length + 3}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  Memuat data petani...
                </td>
              </tr>
            ) : farmers.length === 0 ? (
              <tr>
                <td
                  colSpan={fertilizers.length + 3}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  Tidak ada data petani yang cocok.
                </td>
              </tr>
            ) : (
              farmers.map((farmer) => {
                const quotaMap = new Map(
                  farmer.quotas.map((q) => [q.fertilizerId, q])
                );
                return (
                  <tr key={farmer.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">
                        {farmer.fullName}
                      </div>
                      <div className="font-mono text-xs text-slate-500">
                        {farmer.nik}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700">
                      <div className="flex items-center gap-1 font-semibold">
                        <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                        {farmer.village}, {farmer.district}
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {farmer.commodity} · {farmer.landAreaHa} Ha
                      </div>
                    </td>
                    {fertilizers.map((f) => {
                      const q = quotaMap.get(f.id);
                      const allocated = q?.allocatedQty ?? 0;
                      const redeemed = q?.redeemedQty ?? 0;
                      const remaining = Math.max(0, allocated - redeemed);
                      return (
                        <td
                          key={f.id}
                          className="px-4 py-3.5 text-right tabular-nums"
                        >
                          <div className="font-bold text-slate-900">
                            {remaining} / {allocated} sak
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Ditebus: {redeemed}
                          </div>
                        </td>
                      );
                    })}
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(farmer)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit &amp; Kuota
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </TableWrapper>

      {/* Modal Tambah / Edit Petani */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingFarmer ? "Edit Petani & Alokasi Kuota" : "Tambah Petani e-RDKK"}
        description={`Pengaturan data penerima dan kuota pupuk musim ${ACTIVE_SEASON}.`}
        maxWidthClass="max-w-xl"
      >
        {formError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="farmer-nik"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                NIK (16 Digit) *
              </label>
              <input
                id="farmer-nik"
                type="text"
                inputMode="numeric"
                maxLength={16}
                required
                disabled={Boolean(editingFarmer)}
                value={nik}
                onChange={(e) =>
                  setNik(e.target.value.replace(/\D/g, "").slice(0, 16))
                }
                placeholder="350912..."
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm disabled:bg-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="farmer-name"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Nama Lengkap *
              </label>
              <input
                id="farmer-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="farmer-village"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Desa *
              </label>
              <input
                id="farmer-village"
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="farmer-district"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Kecamatan *
              </label>
              <input
                id="farmer-district"
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="farmer-land"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Luas Lahan (Ha) *
              </label>
              <input
                id="farmer-land"
                type="number"
                step="0.05"
                min="0.05"
                required
                value={landAreaHa}
                onChange={(e) => setLandAreaHa(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="farmer-commodity"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Komoditas Utama *
              </label>
              <input
                id="farmer-commodity"
                type="text"
                required
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
                placeholder="Padi / Kopi / Jagung"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-3">
              Alokasi Kuota Musim {ACTIVE_SEASON} (Sak)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {fertilizers.map((f) => {
                const redeemed =
                  editingFarmer?.quotas.find((q) => q.fertilizerId === f.id)
                    ?.redeemedQty ?? 0;
                return (
                  <div
                    key={f.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor={`quota-${f.id}`}
                        className="text-xs font-bold text-slate-800"
                      >
                        {f.name}
                      </label>
                      <Badge variant="emerald">{f.code}</Badge>
                    </div>
                    <input
                      id={`quota-${f.id}`}
                      type="number"
                      min={redeemed}
                      required
                      value={quotaInputs[f.id] ?? 0}
                      onChange={(e) =>
                        setQuotaInputs((prev) => ({
                          ...prev,
                          [f.id]: Math.max(0, Number.parseInt(e.target.value, 10) || 0),
                        }))
                      }
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold tabular-nums"
                    />
                    {editingFarmer && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        Sudah ditebus: {redeemed} sak
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-11 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Simpan Data Petani"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

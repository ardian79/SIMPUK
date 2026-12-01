"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, UserPlus, Pencil, AlertCircle } from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ACTIVE_SEASON, formatKg } from "@/lib/format";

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
      initialQuotas[f.id] = 200;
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
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#1A1916]">
            Master Petani e-RDKK &amp; Kuota
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Kelola data penerima pupuk bersubsidi dan alokasi kuota (kg) per jenis pupuk.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-press inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
        >
          <UserPlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Tambah Petani
        </button>
      </div>

      {/* Filter & Search */}
      <search>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E695E]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <label htmlFor="admin-farmer-search" className="sr-only">
              Cari NIK atau Nama Petani
            </label>
            <input
              id="admin-farmer-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari NIK atau nama petani"
              className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-white pl-10 pr-4 text-sm text-[#1A1916] placeholder:text-[#8A8478] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter Desa"
            value={villageFilter}
            onChange={(e) => setVillageFilter(e.target.value)}
            className="h-11 rounded-lg border border-[#D6D1C6] bg-white px-3.5 text-sm text-[#1A1916] focus:border-[#166534] focus:outline-none"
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

      {/* Tabel Minimalis: 1 Informasi Per Kolom */}
      <TableWrapper label="Daftar Master Petani e-RDKK">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
            <tr>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Nama Petani</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">NIK</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Desa</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Komoditas</th>
              {fertilizers.map((f) => (
                <th
                  key={f.id}
                  className="px-4 py-3 border-b border-[#E4E0D8] text-right font-mono"
                >
                  Sisa {f.code}
                </th>
              ))}
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E0D8] bg-white">
            {loading ? (
              <tr>
                <td
                  colSpan={fertilizers.length + 5}
                  className="px-4 py-8 text-center text-[#6E695E]"
                >
                  Memuat data petani...
                </td>
              </tr>
            ) : farmers.length === 0 ? (
              <tr>
                <td
                  colSpan={fertilizers.length + 5}
                  className="px-4 py-8 text-center text-[#6E695E]"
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
                  <tr key={farmer.id} className="hover:bg-[#F7F5F0]/60 transition-colors">
                    <td className="px-4 py-3.5 font-medium text-[#1A1916] whitespace-nowrap">
                      {farmer.fullName}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#524E46] whitespace-nowrap">
                      {farmer.nik}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#524E46] whitespace-nowrap">
                      {farmer.village}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#524E46] whitespace-nowrap">
                      {farmer.commodity}
                    </td>
                    {fertilizers.map((f) => {
                      const q = quotaMap.get(f.id);
                      const allocated = q?.allocatedQty ?? 0;
                      const redeemed = q?.redeemedQty ?? 0;
                      const remaining = Math.max(0, allocated - redeemed);
                      return (
                        <td
                          key={f.id}
                          className="px-4 py-3.5 text-right tabular-nums whitespace-nowrap"
                          title={`Alokasi ${formatKg(allocated)} · Ditebus ${formatKg(redeemed)}`}
                        >
                          <span className="font-semibold text-[#1A1916]">
                            {formatKg(remaining)}
                          </span>
                        </td>
                      );
                    })}
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(farmer)}
                        title="Edit Petani & Kuota"
                        aria-label={`Edit ${farmer.fullName}`}
                        className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6D1C6] bg-white text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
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
        description={`Pengaturan data penerima dan kuota pupuk (kg) musim ${ACTIVE_SEASON}.`}
        maxWidthClass="max-w-xl"
      >
        {formError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-3.5 text-sm text-[#991B1B]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="farmer-nik" className="block text-xs font-medium text-[#524E46] mb-1.5">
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
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 font-mono text-sm disabled:bg-[#EFECE4]"
              />
            </div>

            <div>
              <label htmlFor="farmer-name" className="block text-xs font-medium text-[#524E46] mb-1.5">
                Nama Lengkap *
              </label>
              <input
                id="farmer-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="farmer-village" className="block text-xs font-medium text-[#524E46] mb-1.5">
                Desa *
              </label>
              <input
                id="farmer-village"
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="farmer-district" className="block text-xs font-medium text-[#524E46] mb-1.5">
                Kecamatan *
              </label>
              <input
                id="farmer-district"
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="farmer-land" className="block text-xs font-medium text-[#524E46] mb-1.5">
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
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="farmer-commodity" className="block text-xs font-medium text-[#524E46] mb-1.5">
                Komoditas Utama *
              </label>
              <input
                id="farmer-commodity"
                type="text"
                required
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
                placeholder="Padi / Kopi / Jagung"
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-[#E4E0D8] pt-4">
            <p className="text-xs font-semibold text-[#1A1916] mb-3">
              Alokasi Kuota Musim {ACTIVE_SEASON} (kg)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {fertilizers.map((f) => {
                const redeemed =
                  editingFarmer?.quotas.find((q) => q.fertilizerId === f.id)
                    ?.redeemedQty ?? 0;
                return (
                  <div
                    key={f.id}
                    className="rounded-lg border border-[#E4E0D8] bg-[#F7F5F0] p-3"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor={`quota-${f.id}`} className="text-xs font-medium text-[#1A1916]">
                        {f.name}
                      </label>
                      <Badge variant="emerald">{f.code}</Badge>
                    </div>
                    <input
                      id={`quota-${f.id}`}
                      type="number"
                      min={redeemed}
                      step={50}
                      required
                      value={quotaInputs[f.id] ?? 0}
                      onChange={(e) =>
                        setQuotaInputs((prev) => ({
                          ...prev,
                          [f.id]: Math.max(
                            0,
                            Number.parseInt(e.target.value, 10) || 0
                          ),
                        }))
                      }
                      className="h-10 w-full rounded-md border border-[#D6D1C6] bg-white px-3 text-sm font-semibold tabular-nums"
                    />
                    {editingFarmer && (
                      <p className="mt-1 text-xs text-[#6E695E]">
                        Sudah ditebus: {formatKg(redeemed)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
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
              {saving ? "Menyimpan..." : "Simpan Data Petani"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  PackagePlus,
  AlertCircle,
  CheckCircle2,
  MapPin,
  User,
} from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";

interface FertilizerRef {
  id: string;
  code: string;
  name: string;
  unit: string;
}

interface KioskRow {
  id: string;
  code: string;
  name: string;
  village: string;
  district: string;
  address: string;
  isActive: boolean;
  stocks: Array<{
    id: string;
    fertilizerId: string;
    currentQty: number;
    fertilizer: FertilizerRef;
  }>;
  users: Array<{
    id: string;
    name: string;
    email: string;
  }>;
}

export default function AdminKiosPage() {
  const [kiosks, setKiosks] = useState<KioskRow[]>([]);
  const [fertilizers, setFertilizers] = useState<FertilizerRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [village, setVillage] = useState("Desa Silo");
  const [district, setDistrict] = useState("Kec. Silo");
  const [address, setAddress] = useState("");
  const [createAccount, setCreateAccount] = useState(true);
  const [accountName, setAccountName] = useState("");
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("password123");
  const [savingKiosk, setSavingKiosk] = useState(false);
  const [kioskError, setKioskError] = useState<string | null>(null);

  const [stockInOpen, setStockInOpen] = useState(false);
  const [stockKioskId, setStockKioskId] = useState("");
  const [stockFertId, setStockFertId] = useState("");
  const [stockQty, setStockQty] = useState(20);
  const [stockRef, setStockRef] = useState("");
  const [stockNote, setStockNote] = useState("");
  const [savingStock, setSavingStock] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/kiosks", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setKiosks(data.kiosks ?? []);
        setFertilizers(data.fertilizers ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const openStockInModal = (kioskId?: string) => {
    setStockKioskId(kioskId ?? kiosks[0]?.id ?? "");
    setStockFertId(fertilizers[0]?.id ?? "");
    setStockQty(20);
    setStockRef("");
    setStockNote("");
    setStockError(null);
    setStockInOpen(true);
  };

  const handleCreateKiosk = async (e: React.FormEvent) => {
    e.preventDefault();
    setKioskError(null);
    setSavingKiosk(true);
    try {
      const res = await fetch("/api/admin/kiosks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          name,
          village,
          district,
          address,
          createAccount,
          accountName,
          accountEmail: createAccount ? accountEmail : "",
          accountPassword: createAccount ? accountPassword : "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setKioskError(data.error ?? "Gagal menambah kios resmi.");
      } else {
        setCreateOpen(false);
        setCode("");
        setName("");
        setAddress("");
        setAccountName("");
        setAccountEmail("");
        await loadData();
        showToast("Kios resmi baru berhasil ditambahkan.");
      }
    } catch {
      setKioskError("Gangguan jaringan.");
    } finally {
      setSavingKiosk(false);
    }
  };

  const handleStockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setStockError(null);
    setSavingStock(true);
    try {
      const res = await fetch("/api/admin/stock-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kioskId: stockKioskId,
          fertilizerId: stockFertId,
          qty: Number(stockQty),
          referenceId: stockRef,
          note: stockNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStockError(data.error ?? "Gagal mencatat alokasi stok.");
      } else {
        setStockInOpen(false);
        await loadData();
        showToast("Alokasi stok masuk berhasil ditambahkan.");
      }
    } catch {
      setStockError("Gangguan jaringan.");
    } finally {
      setSavingStock(false);
    }
  };

  const toggleActive = async (kiosk: KioskRow) => {
    const res = await fetch("/api/admin/kiosks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: kiosk.id, isActive: !kiosk.isActive }),
    });
    if (res.ok) {
      await loadData();
      showToast(
        `Status ${kiosk.name} diubah menjadi ${!kiosk.isActive ? "Aktif" : "Nonaktif"}.`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#1A1916]">
            Kios resmi dan alokasi stok
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Kelola kios penyalur resmi, akun login petugas, dan distribusi stok masuk dari distributor.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openStockInModal()}
            disabled={kiosks.length === 0 || fertilizers.length === 0}
            className="btn-press inline-flex h-10 items-center gap-2 rounded-lg border border-[#166534]/30 bg-[#EEF5F0] px-4 text-sm font-medium text-[#14532D] hover:bg-[#E2EFE6] disabled:opacity-50 cursor-pointer"
          >
            <PackagePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Alokasi stok masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setKioskError(null);
              setCreateOpen(true);
            }}
            className="btn-press inline-flex h-10 items-center gap-2 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Tambah kios
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-[#166534]/25 bg-[#EEF5F0] p-3.5 text-sm font-medium text-[#14532D]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#166534] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {toast}
        </div>
      )}

      <TableWrapper label="Daftar Kios Resmi dan Saldo Stok">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
            <tr>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Kios resmi</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Akun login</th>
              {fertilizers.map((f) => (
                <th
                  key={f.id}
                  className="px-4 py-3 border-b border-[#E4E0D8] text-right font-mono"
                >
                  {f.code}
                </th>
              ))}
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Status</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E0D8] bg-white">
            {loading ? (
              <tr>
                <td
                  colSpan={fertilizers.length + 4}
                  className="px-4 py-8 text-center text-[#6E695E]"
                >
                  Memuat data kios...
                </td>
              </tr>
            ) : kiosks.length === 0 ? (
              <tr>
                <td
                  colSpan={fertilizers.length + 4}
                  className="px-4 py-8 text-center text-[#6E695E]"
                >
                  Belum ada kios resmi terdaftar.
                </td>
              </tr>
            ) : (
              kiosks.map((kiosk) => {
                const stockMap = new Map(
                  kiosk.stocks.map((s) => [s.fertilizerId, s.currentQty])
                );
                return (
                  <tr key={kiosk.id} className="hover:bg-[#F7F5F0]/60">
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-[#1A1916]">
                          {kiosk.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#6E695E]">
                          {kiosk.code}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-[#524E46]">
                        <MapPin className="h-3.5 w-3.5 text-[#166534] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        {kiosk.village}, {kiosk.district}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      {kiosk.users.length === 0 ? (
                        <span className="text-[#6E695E]">Belum ada akun</span>
                      ) : (
                        kiosk.users.map((u) => (
                          <div key={u.id} className="flex items-center gap-1.5 text-[#524E46]">
                            <User className="h-3.5 w-3.5 text-[#6E695E]" strokeWidth={1.5} aria-hidden="true" />
                            <span className="font-mono">{u.email}</span>
                          </div>
                        ))
                      )}
                    </td>
                    {fertilizers.map((f) => {
                      const qty = stockMap.get(f.id) ?? 0;
                      return (
                        <td
                          key={f.id}
                          className="px-4 py-4 text-right font-semibold tabular-nums text-[#1A1916] whitespace-nowrap"
                        >
                          {qty} sak
                        </td>
                      );
                    })}
                    <td className="px-4 py-4">
                      <Badge variant={kiosk.isActive ? "emerald" : "slate"}>
                        {kiosk.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openStockInModal(kiosk.id)}
                          className="btn-press inline-flex h-9 items-center gap-1 rounded-lg border border-[#166534]/25 bg-[#EEF5F0] px-2.5 text-xs font-medium text-[#14532D] hover:bg-[#E2EFE6] cursor-pointer"
                        >
                          <PackagePlus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                          + Stok
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleActive(kiosk)}
                          className="btn-press inline-flex h-9 items-center rounded-lg border border-[#D6D1C6] bg-white px-2.5 text-xs font-medium text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
                        >
                          {kiosk.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </TableWrapper>

      {/* Modal Tambah Kios Baru */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Tambah kios resmi baru"
        description="Daftarkan kios penyalur resmi beserta opsi pembuatan akun login petugas kios."
        maxWidthClass="max-w-xl"
      >
        {kioskError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-3.5 text-sm text-[#991B1B]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{kioskError}</span>
          </div>
        )}

        <form onSubmit={handleCreateKiosk} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="kiosk-code" className="block text-xs font-medium text-[#524E46] mb-1.5">
                Kode kios *
              </label>
              <input
                id="kiosk-code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="KIOS-SILO-03"
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="kiosk-name" className="block text-xs font-medium text-[#524E46] mb-1.5">
                Nama kios resmi *
              </label>
              <input
                id="kiosk-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="UD Berkah Tani"
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="kiosk-village" className="block text-xs font-medium text-[#524E46] mb-1.5">
                Desa *
              </label>
              <input
                id="kiosk-village"
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="kiosk-district" className="block text-xs font-medium text-[#524E46] mb-1.5">
                Kecamatan *
              </label>
              <input
                id="kiosk-district"
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="kiosk-address" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Alamat lengkap *
            </label>
            <textarea
              id="kiosk-address"
              required
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Jl. Raya Silo No. 20, Desa Silo, Kec. Silo, Kab. Jember"
              className="w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] p-3 text-sm"
            />
          </div>

          <div className="rounded-lg border border-[#E4E0D8] bg-[#F7F5F0] p-4 space-y-3">
            <label className="flex items-center gap-2.5 text-sm font-medium text-[#1A1916] cursor-pointer">
              <input
                type="checkbox"
                checked={createAccount}
                onChange={(e) => setCreateAccount(e.target.checked)}
                className="h-4 w-4 accent-[#166534]"
              />
              Buat sekaligus akun login pengelola kios
            </label>

            {createAccount && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="sm:col-span-2">
                  <label htmlFor="kiosk-acc-name" className="block text-xs font-medium text-[#524E46] mb-1">
                    Nama petugas kios
                  </label>
                  <input
                    id="kiosk-acc-name"
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="Pengelola UD Berkah Tani"
                    className="h-10 w-full rounded-md border border-[#D6D1C6] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="kiosk-acc-email" className="block text-xs font-medium text-[#524E46] mb-1">
                    Email login kios *
                  </label>
                  <input
                    id="kiosk-acc-email"
                    type="email"
                    required={createAccount}
                    value={accountEmail}
                    onChange={(e) => setAccountEmail(e.target.value)}
                    placeholder="kios.baru@simpuk.id"
                    className="h-10 w-full rounded-md border border-[#D6D1C6] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="kiosk-acc-pass" className="block text-xs font-medium text-[#524E46] mb-1">
                    Kata sandi awal *
                  </label>
                  <input
                    id="kiosk-acc-pass"
                    type="text"
                    required={createAccount}
                    minLength={6}
                    value={accountPassword}
                    onChange={(e) => setAccountPassword(e.target.value)}
                    className="h-10 w-full rounded-md border border-[#D6D1C6] bg-white px-3 font-mono text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E0D8]">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn-press h-10 rounded-lg border border-[#D6D1C6] bg-white px-4 text-sm font-medium text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingKiosk}
              className="btn-press h-10 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
            >
              {savingKiosk ? "Menyimpan..." : "Simpan kios"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Alokasi Stok Masuk */}
      <Modal
        open={stockInOpen}
        onClose={() => setStockInOpen(false)}
        title="Alokasi stok masuk ke kios"
        description="Menambah saldo stok kios dan mencatat mutasi IN dari distributor."
        maxWidthClass="max-w-md"
      >
        {stockError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-3.5 text-sm text-[#991B1B]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{stockError}</span>
          </div>
        )}

        <form onSubmit={handleStockIn} className="space-y-4">
          <div>
            <label htmlFor="stock-kiosk" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Kios tujuan *
            </label>
            <select
              id="stock-kiosk"
              required
              value={stockKioskId}
              onChange={(e) => setStockKioskId(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
            >
              {kiosks.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name} ({k.village})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="stock-fert" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Jenis pupuk *
            </label>
            <select
              id="stock-fert"
              required
              value={stockFertId}
              onChange={(e) => setStockFertId(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm"
            >
              {fertilizers.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="stock-qty" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Jumlah masuk (sak) *
            </label>
            <input
              id="stock-qty"
              type="number"
              min={1}
              required
              value={stockQty}
              onChange={(e) =>
                setStockQty(Math.max(1, Number.parseInt(e.target.value, 10) || 1))
              }
              className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 font-semibold tabular-nums text-sm"
            />
          </div>

          <div>
            <label htmlFor="stock-ref" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Nomor surat jalan distributor
            </label>
            <input
              id="stock-ref"
              type="text"
              value={stockRef}
              onChange={(e) => setStockRef(e.target.value)}
              placeholder="SJ-DIST-2026-019"
              className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 font-mono text-sm"
            />
          </div>

          <div>
            <label htmlFor="stock-note" className="block text-xs font-medium text-[#524E46] mb-1.5">
              Catatan pengiriman
            </label>
            <textarea
              id="stock-note"
              rows={2}
              value={stockNote}
              onChange={(e) => setStockNote(e.target.value)}
              placeholder="Distribusi tahap 2 oleh distributor resmi"
              className="w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] p-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E0D8]">
            <button
              type="button"
              onClick={() => setStockInOpen(false)}
              className="btn-press h-10 rounded-lg border border-[#D6D1C6] bg-white px-4 text-sm font-medium text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingStock}
              className="btn-press h-10 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
            >
              {savingStock ? "Memproses..." : "Catat stok masuk"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

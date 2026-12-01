"use client";

import { useEffect, useState, useCallback } from "react";
import { ShieldAlert, Eye, RefreshCw, CheckCircle2 } from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { CustomSelect } from "@/components/ui/custom-select";
import {
  ANOMALY_RULE_LABELS,
  ANOMALY_STATUS_LABELS,
  formatDateTimeWIB,
  formatKg,
  formatRupiah,
} from "@/lib/format";

interface AnomalyRow {
  id: string;
  ruleType: "HIGH_FREQUENCY" | "ODD_HOURS" | "MAX_QUOTA_BURST";
  severity: "YELLOW" | "RED";
  status: "OPEN" | "INVESTIGATING" | "RESOLVED" | "FALSE_POSITIVE";
  message: string;
  createdAt: string;
  kiosk: {
    code: string;
    name: string;
    village: string;
    district: string;
  };
  redemption: {
    id: string;
    receiptCode: string;
    qty: number;
    lockedHetPrice: number;
    totalPrice: number;
    proofPhotoUrl: string;
    createdAt: string;
    farmer: {
      fullName: string;
      maskedNik: string;
      village: string;
    };
    fertilizer: {
      code: string;
      name: string;
      unit: string;
    };
  };
}

export default function AdminAnomaliPage() {
  const [anomalies, setAnomalies] = useState<AnomalyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");

  const [selected, setSelected] = useState<AnomalyRow | null>(null);
  const [newStatus, setNewStatus] = useState<AnomalyRow["status"]>("OPEN");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (severityFilter) params.set("severity", severityFilter);
      const res = await fetch(`/api/admin/anomalies?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setAnomalies(data.anomalies ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, severityFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openDetail = (item: AnomalyRow) => {
    setSelected(item);
    setNewStatus(item.status);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/anomalies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id, status: newStatus }),
      });
      if (res.ok) {
        setSelected(null);
        await loadData();
        setToast("Status penanganan anomali berhasil diperbarui.");
        setTimeout(() => setToast(null), 3500);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#1A1916]">
            Radar Deteksi Anomali Otomatis
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Sistem otomatis mendeteksi transaksi mencurigakan seperti penebusan berulang dalam waktu singkat, transaksi di luar jam operasional, atau penebusan kuota penuh sekaligus.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="btn-press inline-flex h-9 items-center gap-1.5 self-start rounded-lg border border-[#D6D1C6] bg-white px-3 text-xs font-medium text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            strokeWidth={1.5}
            aria-hidden="true"
          />
          Muat Ulang
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-[#166534]/25 bg-[#EEF5F0] p-3.5 text-sm font-medium text-[#14532D]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#166534]" strokeWidth={1.75} aria-hidden="true" />
          {toast}
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        <CustomSelect
          ariaLabel="Filter Status Anomali"
          value={statusFilter}
          onChange={setStatusFilter}
          className="w-full sm:w-52"
          options={[
            { value: "", label: "Semua Status" },
            { value: "OPEN", label: "Terbuka" },
            { value: "INVESTIGATING", label: "Dalam Investigasi" },
            { value: "RESOLVED", label: "Selesai" },
            { value: "FALSE_POSITIVE", label: "Bukan Pelanggaran" },
          ]}
        />

        <CustomSelect
          ariaLabel="Filter Tingkat Keparahan"
          value={severityFilter}
          onChange={setSeverityFilter}
          className="w-full sm:w-56"
          options={[
            { value: "", label: "Semua Tingkat Keparahan" },
            { value: "RED", label: "Kritis (Merah)" },
            { value: "YELLOW", label: "Peringatan (Kuning)" },
          ]}
        />
      </div>

      {/* Tabel Minimalis: 1 Informasi Per Kolom, Aksi Icon-Only */}
      <TableWrapper label="Daftar Peringatan Anomali Transaksi">
        <table className="w-full text-sm">
          <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
            <tr>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-left">Waktu</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Tingkat</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Aturan</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Kios</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Kode Struk</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Status</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E0D8] bg-white">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#6E695E]">
                  Memuat radar anomali...
                </td>
              </tr>
            ) : anomalies.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#6E695E]">
                  Tidak ada peringatan anomali sesuai filter.
                </td>
              </tr>
            ) : (
              anomalies.map((a) => (
                <tr key={a.id} className="hover:bg-[#F7F5F0]/60 transition-colors">
                  <td className="px-4 py-3.5 text-left text-xs text-[#6E695E] whitespace-nowrap">
                    {formatDateTimeWIB(a.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <Badge variant={a.severity === "RED" ? "rose" : "amber"}>
                      {a.severity}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-center text-xs font-medium text-[#1A1916] whitespace-nowrap">
                    {ANOMALY_RULE_LABELS[a.ruleType] ?? a.ruleType}
                  </td>
                  <td className="px-4 py-3.5 text-center font-medium text-[#1A1916] whitespace-nowrap">
                    {a.kiosk.name}
                  </td>
                  <td className="px-4 py-3.5 text-center font-mono text-xs text-[#524E46] whitespace-nowrap">
                    {a.redemption.receiptCode}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <Badge
                      variant={
                        a.status === "OPEN"
                          ? "rose"
                          : a.status === "INVESTIGATING"
                            ? "amber"
                            : a.status === "RESOLVED"
                              ? "emerald"
                              : "slate"
                      }
                    >
                      {ANOMALY_STATUS_LABELS[a.status] ?? a.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <button
                      type="button"
                      onClick={() => openDetail(a)}
                      title="Periksa Anomali"
                      aria-label={`Periksa ${a.redemption.receiptCode}`}
                      className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6D1C6] bg-white text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
                    >
                      <Eye className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableWrapper>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Investigasi Peringatan Anomali"
        description={
          selected
            ? `${ANOMALY_RULE_LABELS[selected.ruleType]} · ${selected.redemption.receiptCode}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {selected && (
          <div className="space-y-5">
            <div
              className={`rounded-lg border p-4 text-sm ${
                selected.severity === "RED"
                  ? "border-[#B91C1C]/20 bg-[#FDF2F2] text-[#991B1B]"
                  : "border-[#92400E]/20 bg-[#FDF6E7] text-[#92400E]"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold mb-1">
                <ShieldAlert className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                {selected.severity} — {ANOMALY_RULE_LABELS[selected.ruleType]}
              </div>
              <p className="text-xs leading-relaxed">{selected.message}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-xl border border-[#E4E0D8] bg-[#E4E0D8] overflow-hidden text-xs">
              <div className="bg-white p-3.5">
                <span className="text-[#6E695E] block">Kios Resmi</span>
                <span className="font-semibold text-[#1A1916] mt-0.5 block">
                  {selected.kiosk.name}
                </span>
                <span className="text-[#6E695E]">{selected.kiosk.village}</span>
              </div>
              <div className="bg-white p-3.5">
                <span className="text-[#6E695E] block">Petani</span>
                <span className="font-semibold text-[#1A1916] mt-0.5 block">
                  {selected.redemption.farmer.fullName}
                </span>
                <span className="font-mono text-[#6E695E]">
                  {selected.redemption.farmer.maskedNik}
                </span>
              </div>
              <div className="bg-white p-3.5">
                <span className="text-[#6E695E] block">Transaksi</span>
                <span className="font-semibold text-[#1A1916] mt-0.5 block">
                  {selected.redemption.fertilizer.name} ({formatKg(selected.redemption.qty)})
                </span>
                <span className="font-semibold text-[#166534] tabular-nums">
                  Total {formatRupiah(selected.redemption.totalPrice)}
                </span>
              </div>
              <div className="bg-white p-3.5">
                <span className="text-[#6E695E] block">Waktu Transaksi</span>
                <span className="font-semibold text-[#1A1916] mt-0.5 block">
                  {formatDateTimeWIB(selected.redemption.createdAt)}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#524E46] mb-2">
                Foto Bukti Serah Terima Di Kios
              </p>
              <div className="rounded-lg border border-[#E4E0D8] bg-[#F7F5F0] p-3 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.redemption.proofPhotoUrl}
                  alt="Bukti serah terima transaksi anomali"
                  className="mx-auto max-h-56 rounded-md object-contain"
                />
              </div>
            </div>

            <form
              onSubmit={handleUpdateStatus}
              className="space-y-4 border-t border-[#E4E0D8] pt-4"
            >
              <div>
                <label
                  htmlFor="anomaly-status-select"
                  className="block text-xs font-medium text-[#524E46] mb-1.5"
                >
                  Perbarui Status Penanganan
                </label>
                <CustomSelect
                  id="anomaly-status-select"
                  ariaLabel="Perbarui Status Penanganan"
                  surface="warm"
                  value={newStatus}
                  onChange={(val) => setNewStatus(val as AnomalyRow["status"])}
                  options={[
                    { value: "OPEN", label: "Terbuka" },
                    { value: "INVESTIGATING", label: "Dalam Investigasi" },
                    { value: "RESOLVED", label: "Selesai Ditindak" },
                    { value: "FALSE_POSITIVE", label: "Bukan Pelanggaran" },
                  ]}
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="btn-press h-10 rounded-lg border border-[#D6D1C6] bg-white px-4 text-sm font-medium text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-press h-10 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Menyimpan..." : "Simpan Status"}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}

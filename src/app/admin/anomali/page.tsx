"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ShieldAlert,
  Eye,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import {
  ANOMALY_RULE_LABELS,
  ANOMALY_STATUS_LABELS,
  formatDateTimeWIB,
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
            Radar deteksi anomali otomatis
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Peringatan otomatis berbasis aturan{" "}
            <code className="font-mono text-xs text-[#1A1916]">HIGH_FREQUENCY</code>,{" "}
            <code className="font-mono text-xs text-[#1A1916]">ODD_HOURS</code>, dan{" "}
            <code className="font-mono text-xs text-[#1A1916]">MAX_QUOTA_BURST</code>.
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
          Muat ulang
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
        <select
          aria-label="Filter status anomali"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-lg border border-[#D6D1C6] bg-white px-3.5 text-sm text-[#1A1916] focus:border-[#166534] focus:outline-none"
        >
          <option value="">Semua status</option>
          <option value="OPEN">Terbuka (OPEN)</option>
          <option value="INVESTIGATING">Dalam investigasi</option>
          <option value="RESOLVED">Selesai</option>
          <option value="FALSE_POSITIVE">Bukan pelanggaran</option>
        </select>

        <select
          aria-label="Filter tingkat keparahan"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="h-11 rounded-lg border border-[#D6D1C6] bg-white px-3.5 text-sm text-[#1A1916] focus:border-[#166534] focus:outline-none"
        >
          <option value="">Semua tingkat keparahan</option>
          <option value="RED">RED — Kritis</option>
          <option value="YELLOW">YELLOW — Peringatan</option>
        </select>
      </div>

      <TableWrapper label="Daftar Peringatan Anomali Transaksi">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
            <tr>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Tingkat dan aturan</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Kios dan transaksi</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Keterangan</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Status</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E0D8] bg-white">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#6E695E]">
                  Memuat radar anomali...
                </td>
              </tr>
            ) : anomalies.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#6E695E]">
                  Tidak ada peringatan anomali sesuai filter.
                </td>
              </tr>
            ) : (
              anomalies.map((a) => (
                <tr key={a.id} className="hover:bg-[#F7F5F0]/60">
                  <td className="px-4 py-4">
                    <Badge variant={a.severity === "RED" ? "rose" : "amber"}>
                      <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      {a.severity}
                    </Badge>
                    <div className="mt-1.5 text-xs font-semibold text-[#1A1916]">
                      {ANOMALY_RULE_LABELS[a.ruleType] ?? a.ruleType}
                    </div>
                    <div className="text-xs text-[#6E695E]">
                      {formatDateTimeWIB(a.createdAt)}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-[#1A1916]">{a.kiosk.name}</div>
                    <div className="font-mono text-xs text-[#6E695E]">
                      {a.redemption.receiptCode}
                    </div>
                    <div className="text-xs text-[#524E46]">
                      {a.redemption.farmer.fullName} · {a.redemption.qty} sak{" "}
                      {a.redemption.fertilizer.code}
                    </div>
                  </td>
                  <td className="px-4 py-4 max-w-md text-xs text-[#524E46] leading-relaxed">
                    {a.message}
                  </td>
                  <td className="px-4 py-4">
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
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => openDetail(a)}
                      className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1A1916] px-3 text-xs font-medium text-white hover:bg-[#33302A] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      Periksa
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
        title="Investigasi peringatan anomali"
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
                <span className="text-[#6E695E] block">Kios resmi</span>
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
                  {selected.redemption.fertilizer.name} ({selected.redemption.qty} sak)
                </span>
                <span className="font-semibold text-[#166534] tabular-nums">
                  Total {formatRupiah(selected.redemption.totalPrice)}
                </span>
              </div>
              <div className="bg-white p-3.5">
                <span className="text-[#6E695E] block">Waktu transaksi</span>
                <span className="font-semibold text-[#1A1916] mt-0.5 block">
                  {formatDateTimeWIB(selected.redemption.createdAt)}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#524E46] mb-2">
                Foto bukti serah terima di kios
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
                  Perbarui status penanganan
                </label>
                <select
                  id="anomaly-status-select"
                  value={newStatus}
                  onChange={(e) =>
                    setNewStatus(e.target.value as AnomalyRow["status"])
                  }
                  className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm font-medium"
                >
                  <option value="OPEN">OPEN — Terbuka</option>
                  <option value="INVESTIGATING">
                    INVESTIGATING — Dalam investigasi
                  </option>
                  <option value="RESOLVED">RESOLVED — Selesai ditindak</option>
                  <option value="FALSE_POSITIVE">
                    FALSE_POSITIVE — Bukan pelanggaran
                  </option>
                </select>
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
                  {saving ? "Menyimpan..." : "Simpan status"}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Radar Deteksi Anomali Otomatis
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Peringatan berbasis aturan (<code>HIGH_FREQUENCY</code>,{" "}
            <code>ODD_HOURS</code>, <code>MAX_QUOTA_BURST</code>) yang dievaluasi
            otomatis setiap penebusan terjadi.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="inline-flex h-10 items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Muat Ulang
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          {toast}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-3">
        <select
          aria-label="Filter status anomali"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
        >
          <option value="">Semua Status</option>
          <option value="OPEN">Terbuka (OPEN)</option>
          <option value="INVESTIGATING">Dalam Investigasi</option>
          <option value="RESOLVED">Selesai</option>
          <option value="FALSE_POSITIVE">Bukan Pelanggaran</option>
        </select>

        <select
          aria-label="Filter tingkat keparahan"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
        >
          <option value="">Semua Tingkat Keparahan</option>
          <option value="RED">RED (Kritis)</option>
          <option value="YELLOW">YELLOW (Peringatan)</option>
        </select>
      </div>

      <TableWrapper label="Daftar Peringatan Anomali Transaksi">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3 border-b border-slate-200">Tingkat &amp; Aturan</th>
              <th className="px-4 py-3 border-b border-slate-200">Kios &amp; Transaksi</th>
              <th className="px-4 py-3 border-b border-slate-200">Keterangan</th>
              <th className="px-4 py-3 border-b border-slate-200">Status</th>
              <th className="px-4 py-3 border-b border-slate-200 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Memuat radar anomali...
                </td>
              </tr>
            ) : anomalies.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Tidak ada peringatan anomali sesuai filter.
                </td>
              </tr>
            ) : (
              anomalies.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-4">
                    <Badge variant={a.severity === "RED" ? "rose" : "amber"}>
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {a.severity}
                    </Badge>
                    <div className="mt-1.5 text-xs font-bold text-slate-900">
                      {ANOMALY_RULE_LABELS[a.ruleType] ?? a.ruleType}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {formatDateTimeWIB(a.createdAt)}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-bold text-slate-900">{a.kiosk.name}</div>
                    <div className="font-mono text-xs text-slate-500">
                      {a.redemption.receiptCode}
                    </div>
                    <div className="text-xs text-slate-600">
                      {a.redemption.farmer.fullName} · {a.redemption.qty} sak{" "}
                      {a.redemption.fertilizer.code}
                    </div>
                  </td>
                  <td className="px-4 py-4 max-w-md text-xs text-slate-700 leading-relaxed">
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
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Periksa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableWrapper>

      {/* Modal Detail Transaksi & Ubah Status Anomali */}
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
              className={`rounded-xl border p-4 text-sm ${
                selected.severity === "RED"
                  ? "border-rose-200 bg-rose-50 text-rose-900"
                  : "border-amber-200 bg-amber-50 text-amber-950"
              }`}
            >
              <div className="flex items-center gap-2 font-bold mb-1">
                <ShieldAlert className="h-4 w-4" />
                {selected.severity} — {ANOMALY_RULE_LABELS[selected.ruleType]}
              </div>
              <p className="text-xs leading-relaxed">{selected.message}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">Kios Resmi</span>
                <span className="font-bold text-slate-900">{selected.kiosk.name}</span>
                <span className="block text-slate-500">{selected.kiosk.village}</span>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">Petani</span>
                <span className="font-bold text-slate-900">
                  {selected.redemption.farmer.fullName}
                </span>
                <span className="block font-mono text-slate-500">
                  {selected.redemption.farmer.maskedNik}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">Transaksi</span>
                <span className="font-bold text-slate-900">
                  {selected.redemption.fertilizer.name} ({selected.redemption.qty} sak)
                </span>
                <span className="block font-semibold text-emerald-700 tabular-nums">
                  Total: {formatRupiah(selected.redemption.totalPrice)}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">Waktu Transaksi</span>
                <span className="font-bold text-slate-900">
                  {formatDateTimeWIB(selected.redemption.createdAt)}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-700 mb-2">
                Foto Bukti Serah Terima di Kios
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.redemption.proofPhotoUrl}
                  alt="Bukti serah terima transaksi anomali"
                  className="mx-auto max-h-56 rounded-lg object-contain"
                />
              </div>
            </div>

            <form
              onSubmit={handleUpdateStatus}
              className="space-y-4 border-t border-slate-200 pt-4"
            >
              <div>
                <label
                  htmlFor="anomaly-status-select"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Perbarui Status Penanganan
                </label>
                <select
                  id="anomaly-status-select"
                  value={newStatus}
                  onChange={(e) =>
                    setNewStatus(e.target.value as AnomalyRow["status"])
                  }
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
                >
                  <option value="OPEN">OPEN — Terbuka</option>
                  <option value="INVESTIGATING">
                    INVESTIGATING — Dalam Investigasi
                  </option>
                  <option value="RESOLVED">RESOLVED — Selesai Ditindak</option>
                  <option value="FALSE_POSITIVE">
                    FALSE_POSITIVE — Bukan Pelanggaran
                  </option>
                </select>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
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

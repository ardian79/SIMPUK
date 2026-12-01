"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Megaphone,
  Eye,
  RefreshCw,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import {
  formatDateTimeWIB,
  REPORT_CATEGORY_LABELS,
  REPORT_STATUS_LABELS,
} from "@/lib/format";

interface ReportRow {
  id: string;
  ticketCode: string;
  locationDetail: string;
  category: "OVER_HET" | "HOARDING" | "FAKE_DATA" | "OTHER";
  description: string;
  evidencePhotoUrl: string;
  status: "DITERIMA" | "VERIFIKASI_LAPANGAN" | "SELESAI" | "DITOLAK";
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
  kiosk: {
    code: string;
    name: string;
    village: string;
  } | null;
}

export default function AdminLaporanPage() {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [selected, setSelected] = useState<ReportRow | null>(null);
  const [newStatus, setNewStatus] = useState<ReportRow["status"]>("DITERIMA");
  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (categoryFilter) params.set("category", categoryFilter);
      const res = await fetch(`/api/admin/reports?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openFollowUp = (item: ReportRow) => {
    setSelected(item);
    setNewStatus(item.status);
    setAdminNote(item.adminNote ?? "");
  };

  const handleSaveFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          status: newStatus,
          adminNote,
        }),
      });
      if (res.ok) {
        setSelected(null);
        await loadData();
        setToast(
          `Tindak lanjut tiket ${selected.ticketCode} tersimpan dan tampil di halaman pelacakan publik.`
        );
        setTimeout(() => setToast(null), 4000);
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
            Tindak Lanjut Laporan Anonim (Whistleblowing)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tinjau bukti foto pelanggaran, perbarui status verifikasi lapangan,
            dan tulis catatan resmi yang transparan bagi pelapor melalui kode
            tiket.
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
          aria-label="Filter status laporan"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
        >
          <option value="">Semua Status</option>
          <option value="DITERIMA">Diterima</option>
          <option value="VERIFIKASI_LAPANGAN">Verifikasi Lapangan</option>
          <option value="SELESAI">Selesai Ditindaklanjuti</option>
          <option value="DITOLAK">Ditolak</option>
        </select>

        <select
          aria-label="Filter kategori pelanggaran"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
        >
          <option value="">Semua Kategori</option>
          <option value="OVER_HET">Penjualan di Atas HET</option>
          <option value="HOARDING">Penimbunan Pupuk</option>
          <option value="FAKE_DATA">Manipulasi Data Penerima</option>
          <option value="OTHER">Pelanggaran Lainnya</option>
        </select>
      </div>

      <TableWrapper label="Daftar Tiket Laporan Anonim">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3 border-b border-slate-200">Kode Tiket &amp; Tanggal</th>
              <th className="px-4 py-3 border-b border-slate-200">Kategori &amp; Lokasi</th>
              <th className="px-4 py-3 border-b border-slate-200">Kronologi</th>
              <th className="px-4 py-3 border-b border-slate-200">Status</th>
              <th className="px-4 py-3 border-b border-slate-200 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Memuat daftar laporan anonim...
                </td>
              </tr>
            ) : reports.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Tidak ada laporan anonim sesuai filter.
                </td>
              </tr>
            ) : (
              reports.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-4">
                    <div className="font-mono text-xs font-extrabold text-slate-900">
                      {r.ticketCode}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {formatDateTimeWIB(r.createdAt)}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-xs font-bold text-slate-900">
                      {REPORT_CATEGORY_LABELS[r.category] ?? r.category}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                      {r.locationDetail}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {r.kiosk ? `Kios: ${r.kiosk.name}` : "Oknum Luar Kios"}
                    </div>
                  </td>
                  <td className="px-4 py-4 max-w-sm text-xs text-slate-700 line-clamp-3">
                    {r.description}
                  </td>
                  <td className="px-4 py-4">
                    <Badge
                      variant={
                        r.status === "SELESAI"
                          ? "emerald"
                          : r.status === "VERIFIKASI_LAPANGAN"
                            ? "amber"
                            : r.status === "DITOLAK"
                              ? "rose"
                              : "blue"
                      }
                    >
                      {REPORT_STATUS_LABELS[r.status] ?? r.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => openFollowUp(r)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Tindak Lanjut
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableWrapper>

      {/* Modal Detail & Tindak Lanjut Laporan */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Tindak Lanjut Tiket ${selected.ticketCode}` : "Detail Laporan"}
        description="Identitas pelapor tidak dicatat oleh sistem (100% anonim)."
        maxWidthClass="max-w-xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
              Pelapor dilindungi: 0 data pribadi pelapor tersimpan di database.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">Kategori Pelanggaran</span>
                <span className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                  <Megaphone className="h-3.5 w-3.5 text-rose-600" />
                  {REPORT_CATEGORY_LABELS[selected.category]}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">Lokasi &amp; Kios Terlapor</span>
                <span className="font-bold text-slate-900 block mt-0.5">
                  {selected.locationDetail}
                </span>
                <span className="text-slate-500">
                  {selected.kiosk ? selected.kiosk.name : "Oknum Luar Kios / Tidak Diketahui"}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold text-slate-600 mb-1">
                Kronologi Laporan
              </p>
              <p className="text-sm text-slate-900 leading-relaxed whitespace-pre-line">
                {selected.description}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-700 mb-2">
                Foto Bukti Pelanggaran
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.evidencePhotoUrl}
                  alt="Bukti foto laporan pelanggaran"
                  className="mx-auto max-h-60 rounded-lg object-contain"
                />
              </div>
            </div>

            <form
              onSubmit={handleSaveFollowUp}
              className="space-y-4 border-t border-slate-200 pt-4"
            >
              <div>
                <label
                  htmlFor="report-status-select"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Status Penanganan *
                </label>
                <select
                  id="report-status-select"
                  value={newStatus}
                  onChange={(e) =>
                    setNewStatus(e.target.value as ReportRow["status"])
                  }
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
                >
                  <option value="DITERIMA">DITERIMA</option>
                  <option value="VERIFIKASI_LAPANGAN">VERIFIKASI_LAPANGAN</option>
                  <option value="SELESAI">SELESAI</option>
                  <option value="DITOLAK">DITOLAK</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="report-admin-note"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Catatan Publik Dinas Pertanian (Tampil di Halaman /lacak)
                </label>
                <textarea
                  id="report-admin-note"
                  rows={3}
                  maxLength={1000}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Tuliskan hasil verifikasi lapangan atau langkah tindak lanjut resmi..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm"
                />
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
                  {saving ? "Menyimpan..." : "Simpan Tindak Lanjut"}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}

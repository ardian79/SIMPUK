"use client";

import { useEffect, useState, useCallback } from "react";
import {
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
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#1A1916]">
            Tindak lanjut laporan anonim
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Tinjau bukti pelanggaran, perbarui status verifikasi lapangan, dan
            publikasikan catatan resmi untuk pelapor melalui kode tiket.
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
          aria-label="Filter status laporan"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-lg border border-[#D6D1C6] bg-white px-3.5 text-sm text-[#1A1916] focus:border-[#166534] focus:outline-none"
        >
          <option value="">Semua status</option>
          <option value="DITERIMA">Diterima</option>
          <option value="VERIFIKASI_LAPANGAN">Verifikasi lapangan</option>
          <option value="SELESAI">Selesai ditindaklanjuti</option>
          <option value="DITOLAK">Ditolak</option>
        </select>

        <select
          aria-label="Filter kategori pelanggaran"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-11 rounded-lg border border-[#D6D1C6] bg-white px-3.5 text-sm text-[#1A1916] focus:border-[#166534] focus:outline-none"
        >
          <option value="">Semua kategori</option>
          <option value="OVER_HET">Penjualan di atas HET</option>
          <option value="HOARDING">Penimbunan pupuk</option>
          <option value="FAKE_DATA">Manipulasi data penerima</option>
          <option value="OTHER">Pelanggaran lainnya</option>
        </select>
      </div>

      <TableWrapper label="Daftar Tiket Laporan Anonim">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
            <tr>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Kode tiket dan tanggal</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Kategori dan lokasi</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Kronologi</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8]">Status</th>
              <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E0D8] bg-white">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#6E695E]">
                  Memuat daftar laporan anonim...
                </td>
              </tr>
            ) : reports.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#6E695E]">
                  Tidak ada laporan anonim sesuai filter.
                </td>
              </tr>
            ) : (
              reports.map((r) => (
                <tr key={r.id} className="hover:bg-[#F7F5F0]/60">
                  <td className="px-4 py-4">
                    <div className="font-mono text-xs font-semibold text-[#1A1916]">
                      {r.ticketCode}
                    </div>
                    <div className="text-xs text-[#6E695E] mt-0.5">
                      {formatDateTimeWIB(r.createdAt)}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-xs font-semibold text-[#1A1916]">
                      {REPORT_CATEGORY_LABELS[r.category] ?? r.category}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-[#524E46]">
                      <MapPin className="h-3.5 w-3.5 text-[#166534] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      {r.locationDetail}
                    </div>
                    <div className="text-xs text-[#6E695E]">
                      {r.kiosk ? `Kios: ${r.kiosk.name}` : "Oknum luar kios"}
                    </div>
                  </td>
                  <td className="px-4 py-4 max-w-sm text-xs text-[#524E46] line-clamp-3 leading-relaxed">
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
                      className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#166534] px-3 text-xs font-medium text-white hover:bg-[#14532D] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      Tindak lanjut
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
        title={selected ? `Tindak lanjut tiket ${selected.ticketCode}` : "Detail laporan"}
        description="Identitas pelapor tidak dicatat oleh sistem (anonim penuh)."
        maxWidthClass="max-w-xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 rounded-lg border border-[#166534]/20 bg-[#EEF5F0]/70 px-3.5 py-2.5 text-xs font-medium text-[#14532D]">
              <ShieldCheck className="h-4 w-4 text-[#166534] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              Pelapor dilindungi: 0 data pribadi pelapor tersimpan di database.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-xl border border-[#E4E0D8] bg-[#E4E0D8] overflow-hidden text-xs">
              <div className="bg-white p-3.5">
                <span className="text-[#6E695E] block">Kategori pelanggaran</span>
                <span className="font-semibold text-[#1A1916] mt-0.5 block">
                  {REPORT_CATEGORY_LABELS[selected.category]}
                </span>
              </div>
              <div className="bg-white p-3.5">
                <span className="text-[#6E695E] block">Lokasi dan kios terlapor</span>
                <span className="font-semibold text-[#1A1916] block mt-0.5">
                  {selected.locationDetail}
                </span>
                <span className="text-[#6E695E]">
                  {selected.kiosk ? selected.kiosk.name : "Oknum luar kios / tidak diketahui"}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-[#E4E0D8] bg-[#F7F5F0] p-4">
              <p className="text-xs font-medium text-[#524E46] mb-1">
                Kronologi laporan
              </p>
              <p className="text-sm text-[#1A1916] leading-relaxed whitespace-pre-line">
                {selected.description}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#524E46] mb-2">
                Foto bukti pelanggaran
              </p>
              <div className="rounded-lg border border-[#E4E0D8] bg-[#F7F5F0] p-3 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.evidencePhotoUrl}
                  alt="Bukti foto laporan pelanggaran"
                  className="mx-auto max-h-60 rounded-md object-contain"
                />
              </div>
            </div>

            <form
              onSubmit={handleSaveFollowUp}
              className="space-y-4 border-t border-[#E4E0D8] pt-4"
            >
              <div>
                <label
                  htmlFor="report-status-select"
                  className="block text-xs font-medium text-[#524E46] mb-1.5"
                >
                  Status penanganan *
                </label>
                <select
                  id="report-status-select"
                  value={newStatus}
                  onChange={(e) =>
                    setNewStatus(e.target.value as ReportRow["status"])
                  }
                  className="h-11 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3 text-sm font-medium"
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
                  className="block text-xs font-medium text-[#524E46] mb-1.5"
                >
                  Catatan publik Dinas Pertanian (tampil di halaman /lacak)
                </label>
                <textarea
                  id="report-admin-note"
                  rows={3}
                  maxLength={1000}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Tuliskan hasil verifikasi lapangan atau langkah tindak lanjut resmi"
                  className="w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] p-3 text-sm"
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
                  {saving ? "Menyimpan..." : "Simpan tindak lanjut"}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}

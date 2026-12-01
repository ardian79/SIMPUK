"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Image as ImageIcon,
  Printer,
  RefreshCw,
} from "lucide-react";
import { TableWrapper } from "@/components/ui/table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import {
  DigitalReceiptModal,
  type ReceiptData,
} from "@/components/kios/digital-receipt-modal";
import { formatDateTimeWIB, formatKg, formatRupiah } from "@/lib/format";

interface StockMutationItem {
  id: string;
  type: "IN" | "OUT";
  qty: number;
  referenceId: string | null;
  note: string | null;
  createdBy: string;
  createdAt: string;
  fertilizer: {
    code: string;
    name: string;
    unit: string;
  };
}

export default function KiosRiwayatPage() {
  const [activeTab, setActiveTab] = useState<"redemptions" | "mutations">(
    "redemptions"
  );
  const [redemptions, setRedemptions] = useState<ReceiptData[]>([]);
  const [mutations, setMutations] = useState<StockMutationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null);
  const [photoModalUrl, setPhotoModalUrl] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [redRes, stockRes] = await Promise.all([
        fetch("/api/kios/redemptions", { cache: "no-store" }),
        fetch("/api/kios/stocks", { cache: "no-store" }),
      ]);
      if (redRes.ok) {
        const d = await redRes.json();
        setRedemptions(d.redemptions ?? []);
      }
      if (stockRes.ok) {
        const s = await stockRes.json();
        setMutations(s.mutations ?? []);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#1A1916]">
            Riwayat Transaksi &amp; Mutasi Stok
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Catatan penebusan petani dan buku kas stok keluar-masuk (kg).
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="btn-press inline-flex h-10 items-center gap-1.5 self-start rounded-lg border border-[#D6D1C6] bg-white px-3.5 text-xs font-medium text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            strokeWidth={1.5}
            aria-hidden="true"
          />
          Segarkan Data
        </button>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Kategori Riwayat Kios"
        className="inline-flex rounded-lg border border-[#E4E0D8] bg-[#EFECE4] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "redemptions"}
          onClick={() => setActiveTab("redemptions")}
          className={`btn-press inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-sm font-medium cursor-pointer ${
            activeTab === "redemptions"
              ? "bg-white text-[#1A1916]"
              : "text-[#524E46] hover:text-[#1A1916]"
          }`}
        >
          Transaksi Penebusan
          <span className="font-mono text-xs text-[#6E695E] tabular-nums">
            {redemptions.length}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "mutations"}
          onClick={() => setActiveTab("mutations")}
          className={`btn-press inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-sm font-medium cursor-pointer ${
            activeTab === "mutations"
              ? "bg-white text-[#1A1916]"
              : "text-[#524E46] hover:text-[#1A1916]"
          }`}
        >
          Mutasi Stok
          <span className="font-mono text-xs text-[#6E695E] tabular-nums">
            {mutations.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Transaksi Penebusan — Kolom Terpisah & Aksi Icon-Only */}
      {activeTab === "redemptions" && (
        <TableWrapper label="Daftar Transaksi Penebusan Kios">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
              <tr>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Kode Struk</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Waktu</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Petani</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Pupuk</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Jumlah</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Total HET</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E0D8] bg-white">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#6E695E]">
                    Memuat riwayat transaksi...
                  </td>
                </tr>
              ) : redemptions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#6E695E]">
                    Belum ada transaksi penebusan tercatat.
                  </td>
                </tr>
              ) : (
                redemptions.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F7F5F0]/60 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs font-medium text-[#1A1916] whitespace-nowrap">
                      {r.receiptCode}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#6E695E] whitespace-nowrap">
                      {formatDateTimeWIB(r.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#1A1916] whitespace-nowrap">
                      {r.farmer.fullName}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="emerald">{r.fertilizer.code}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#1A1916] whitespace-nowrap">
                      {formatKg(r.qty)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#166534] whitespace-nowrap">
                      {formatRupiah(r.totalPrice)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPhotoModalUrl(r.proofPhotoUrl)}
                          title="Lihat Foto Bukti"
                          aria-label={`Lihat Foto ${r.receiptCode}`}
                          className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6D1C6] bg-white text-[#524E46] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
                        >
                          <ImageIcon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(r)}
                          title="Cetak Ulang Struk"
                          aria-label={`Cetak Struk ${r.receiptCode}`}
                          className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#166534]/25 bg-[#EEF5F0] text-[#14532D] hover:bg-[#E2EFE6] cursor-pointer"
                        >
                          <Printer className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableWrapper>
      )}

      {/* Tab 2: Buku Kas Mutasi Stok */}
      {activeTab === "mutations" && (
        <TableWrapper label="Buku Kas Mutasi Stok Kios">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
              <tr>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Waktu</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Tipe</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Pupuk</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Jumlah</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Keterangan</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Pencatat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E0D8] bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6E695E]">
                    Memuat buku kas mutasi stok...
                  </td>
                </tr>
              ) : mutations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6E695E]">
                    Belum ada mutasi stok tercatat.
                  </td>
                </tr>
              ) : (
                mutations.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F7F5F0]/60 transition-colors">
                    <td className="px-4 py-3.5 text-xs text-[#6E695E] whitespace-nowrap">
                      {formatDateTimeWIB(m.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      {m.type === "IN" ? (
                        <Badge variant="emerald">
                          <ArrowDownLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          Masuk
                        </Badge>
                      ) : (
                        <Badge variant="amber">
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          Keluar
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#1A1916] whitespace-nowrap">
                      {m.fertilizer.code}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap">
                      <span
                        className={
                          m.type === "IN" ? "text-[#166534]" : "text-[#92400E]"
                        }
                      >
                        {m.type === "IN" ? "+" : "-"}
                        {formatKg(m.qty)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#524E46] max-w-[260px] truncate">
                      {m.note ?? "—"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#524E46] whitespace-nowrap">
                      {m.createdBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableWrapper>
      )}

      <Modal
        open={Boolean(photoModalUrl)}
        onClose={() => setPhotoModalUrl(null)}
        title="Foto Bukti Serah Terima"
        maxWidthClass="max-w-lg"
      >
        {photoModalUrl && (
          <div className="text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoModalUrl}
              alt="Foto bukti serah terima pupuk"
              className="mx-auto max-h-[65vh] rounded-lg border border-[#E4E0D8] object-contain"
            />
          </div>
        )}
      </Modal>

      <DigitalReceiptModal
        open={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        receipt={selectedReceipt}
      />
    </div>
  );
}

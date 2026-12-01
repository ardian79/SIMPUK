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
import { formatDateTimeWIB, formatRupiah } from "@/lib/format";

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
            Riwayat transaksi dan mutasi stok
          </h1>
          <p className="mt-1 text-sm text-[#524E46]">
            Catatan penebusan petani dan buku kas stok keluar-masuk kios resmi.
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
          Segarkan data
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
          Transaksi penebusan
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
          Mutasi stok
          <span className="font-mono text-xs text-[#6E695E] tabular-nums">
            {mutations.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Transaksi Penebusan */}
      {activeTab === "redemptions" && (
        <TableWrapper label="Daftar Transaksi Penebusan Kios">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F3F0E8] text-xs font-medium text-[#524E46]">
              <tr>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Kode struk dan waktu</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Petani</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Pupuk</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Qty</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Total HET</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E0D8] bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6E695E]">
                    Memuat riwayat transaksi...
                  </td>
                </tr>
              ) : redemptions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6E695E]">
                    Belum ada transaksi penebusan tercatat.
                  </td>
                </tr>
              ) : (
                redemptions.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F7F5F0]/60">
                    <td className="px-4 py-3.5">
                      <div className="font-mono text-xs font-medium text-[#1A1916]">
                        {r.receiptCode}
                      </div>
                      <div className="text-xs text-[#6E695E]">
                        {formatDateTimeWIB(r.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-[#1A1916]">
                        {r.farmer.fullName}
                      </div>
                      <div className="font-mono text-xs text-[#6E695E]">
                        {r.farmer.maskedNik}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="emerald">{r.fertilizer.code}</Badge>
                      <div className="mt-1 text-xs text-[#524E46]">
                        {r.fertilizer.name}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#1A1916]">
                      {r.qty} sak
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#166534]">
                      {formatRupiah(r.totalPrice)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPhotoModalUrl(r.proofPhotoUrl)}
                          className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-2.5 text-xs font-medium text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
                        >
                          <ImageIcon className="h-3.5 w-3.5 text-[#524E46]" strokeWidth={1.5} aria-hidden="true" />
                          Foto
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(r)}
                          className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#166534]/25 bg-[#EEF5F0] px-2.5 text-xs font-medium text-[#14532D] hover:bg-[#E2EFE6] cursor-pointer"
                        >
                          <Printer className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                          Struk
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
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Waktu (WIB)</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Tipe</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Pupuk</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8] text-right">Jumlah</th>
                <th className="px-4 py-3 border-b border-[#E4E0D8]">Keterangan dan referensi</th>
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
                  <tr key={m.id} className="hover:bg-[#F7F5F0]/60">
                    <td className="px-4 py-3.5 text-xs text-[#524E46] whitespace-nowrap">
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
                    <td className="px-4 py-3.5 font-medium text-[#1A1916]">
                      {m.fertilizer.name}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                      <span
                        className={
                          m.type === "IN" ? "text-[#166534]" : "text-[#92400E]"
                        }
                      >
                        {m.type === "IN" ? "+" : "-"}
                        {m.qty} sak
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#524E46]">
                      <div>{m.note ?? "—"}</div>
                      {m.referenceId && (
                        <div className="font-mono text-[11px] text-[#6E695E]">
                          Ref: {m.referenceId}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#524E46]">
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

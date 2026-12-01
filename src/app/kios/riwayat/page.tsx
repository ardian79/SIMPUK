"use client";

import { useEffect, useState } from "react";
import {
  ReceiptText,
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
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Riwayat Transaksi &amp; Mutasi Stok
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Catatan lengkap penebusan petani dan buku kas stok keluar-masuk kios.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="inline-flex h-11 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Segarkan Data
        </button>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Kategori Riwayat Kios"
        className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "redemptions"}
          onClick={() => setActiveTab("redemptions")}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
            activeTab === "redemptions"
              ? "bg-emerald-700 text-white"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <ReceiptText className="h-4 w-4" />
          Transaksi Penebusan ({redemptions.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "mutations"}
          onClick={() => setActiveTab("mutations")}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
            activeTab === "mutations"
              ? "bg-emerald-700 text-white"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <ArrowDownLeft className="h-4 w-4" />
          Buku Kas Mutasi Stok ({mutations.length})
        </button>
      </div>

      {/* Tab 1: Transaksi Penebusan */}
      {activeTab === "redemptions" && (
        <TableWrapper label="Daftar Transaksi Penebusan Kios">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3 border-b border-slate-200">Kode Struk &amp; Waktu</th>
                <th className="px-4 py-3 border-b border-slate-200">Petani</th>
                <th className="px-4 py-3 border-b border-slate-200">Pupuk</th>
                <th className="px-4 py-3 border-b border-slate-200 text-right">Qty</th>
                <th className="px-4 py-3 border-b border-slate-200 text-right">Total HET</th>
                <th className="px-4 py-3 border-b border-slate-200 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Memuat riwayat transaksi...
                  </td>
                </tr>
              ) : redemptions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Belum ada transaksi penebusan tercatat.
                  </td>
                </tr>
              ) : (
                redemptions.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-mono text-xs font-bold text-slate-900">
                        {r.receiptCode}
                      </div>
                      <div className="text-xs text-slate-500">
                        {formatDateTimeWIB(r.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">
                        {r.farmer.fullName}
                      </div>
                      <div className="font-mono text-xs text-slate-500">
                        {r.farmer.maskedNik}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="emerald">{r.fertilizer.code}</Badge>
                      <div className="mt-0.5 text-xs text-slate-600">
                        {r.fertilizer.name}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums text-slate-900">
                      {r.qty} sak
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums text-emerald-700">
                      {formatRupiah(r.totalPrice)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPhotoModalUrl(r.proofPhotoUrl)}
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          Foto
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(r)}
                          className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                        >
                          <Printer className="h-3.5 w-3.5" />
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
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3 border-b border-slate-200">Waktu (WIB)</th>
                <th className="px-4 py-3 border-b border-slate-200">Tipe</th>
                <th className="px-4 py-3 border-b border-slate-200">Pupuk</th>
                <th className="px-4 py-3 border-b border-slate-200 text-right">Jumlah</th>
                <th className="px-4 py-3 border-b border-slate-200">Keterangan / Referensi</th>
                <th className="px-4 py-3 border-b border-slate-200">Pencatat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Memuat buku kas mutasi stok...
                  </td>
                </tr>
              ) : mutations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Belum ada mutasi stok tercatat.
                  </td>
                </tr>
              ) : (
                mutations.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {formatDateTimeWIB(m.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      {m.type === "IN" ? (
                        <Badge variant="emerald">
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                          MASUK (IN)
                        </Badge>
                      ) : (
                        <Badge variant="amber">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                          KELUAR (OUT)
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {m.fertilizer.name}
                    </td>
                    <td className="px-4 py-3.5 text-right font-extrabold tabular-nums">
                      <span
                        className={
                          m.type === "IN" ? "text-emerald-700" : "text-amber-700"
                        }
                      >
                        {m.type === "IN" ? "+" : "-"}
                        {m.qty} sak
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700">
                      <div>{m.note ?? "—"}</div>
                      {m.referenceId && (
                        <div className="font-mono text-[11px] text-slate-400">
                          Ref: {m.referenceId}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {m.createdBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableWrapper>
      )}

      {/* Modal Foto Bukti */}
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
              className="mx-auto max-h-[65vh] rounded-xl border border-slate-200 object-contain"
            />
          </div>
        )}
      </Modal>

      {/* Modal Cetak Ulang Struk */}
      <DigitalReceiptModal
        open={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        receipt={selectedReceipt}
      />
    </div>
  );
}

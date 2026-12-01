"use client";

import { Lock, Printer, Sprout, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { formatDateTimeWIB, formatRupiah } from "@/lib/format";

export interface ReceiptData {
  id: string;
  receiptCode: string;
  seasonYear: string;
  qty: number;
  lockedHetPrice: number;
  totalPrice: number;
  proofPhotoUrl: string;
  createdAt: string;
  kiosk: {
    name: string;
    address: string;
    village: string;
    district: string;
  };
  farmer: {
    fullName: string;
    maskedNik: string;
    village: string;
    district: string;
  };
  fertilizer: {
    code: string;
    name: string;
    unit: string;
  };
}

interface DigitalReceiptModalProps {
  open: boolean;
  onClose: () => void;
  receipt: ReceiptData | null;
  remainingQuota?: number | null;
}

export function DigitalReceiptModal({
  open,
  onClose,
  receipt,
  remainingQuota,
}: DigitalReceiptModalProps) {
  if (!receipt) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Struk Digital Resmi SIMPUK"
      description="Bukti penebusan pupuk bersubsidi dengan harga HET terkunci."
      maxWidthClass="max-w-md"
    >
      <div className="rounded-2xl border-2 border-slate-900 bg-white p-5 space-y-4">
        {/* Header Struk */}
        <div className="text-center border-b border-dashed border-slate-300 pb-4">
          <div className="inline-flex items-center gap-1.5 text-emerald-700 font-extrabold text-sm tracking-wide">
            <Sprout className="h-4 w-4" />
            STRUK RESMI SIMPUK
          </div>
          <p className="mt-1 font-bold text-slate-900">{receipt.kiosk.name}</p>
          <p className="text-xs text-slate-500">{receipt.kiosk.address}</p>
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-[11px] font-bold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            TRANSAKSI TERVERIFIKASI
          </div>
        </div>

        {/* Metadata Transaksi */}
        <div className="space-y-1.5 text-xs border-b border-dashed border-slate-300 pb-4">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Kode Struk</span>
            <span className="font-mono font-bold text-slate-900">
              {receipt.receiptCode}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Tanggal / Jam</span>
            <span className="font-semibold text-slate-800">
              {formatDateTimeWIB(receipt.createdAt)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Musim Tanam</span>
            <span className="font-semibold text-slate-800">
              {receipt.seasonYear}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Nama Petani</span>
            <span className="font-bold text-slate-900">
              {receipt.farmer.fullName}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">NIK (Tersamar)</span>
            <span className="font-mono font-semibold text-slate-800">
              {receipt.farmer.maskedNik}
            </span>
          </div>
        </div>

        {/* Rincian Pupuk & HET Terkunci */}
        <div className="space-y-2 text-sm border-b border-dashed border-slate-300 pb-4">
          <div className="flex justify-between gap-2">
            <span className="font-bold text-slate-900">
              {receipt.fertilizer.name}
            </span>
            <span className="font-bold tabular-nums text-slate-900">
              {receipt.qty} sak
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5 text-emerald-700" />
              Harga HET Terkunci ({receipt.fertilizer.unit})
            </span>
            <span className="font-semibold tabular-nums">
              {formatRupiah(receipt.lockedHetPrice)}
            </span>
          </div>
          <div className="flex justify-between items-baseline pt-2 border-t border-slate-200">
            <span className="text-sm font-bold text-slate-900">Total Bayar</span>
            <span className="text-lg font-extrabold tabular-nums text-emerald-700">
              {formatRupiah(receipt.totalPrice)}
            </span>
          </div>
          {typeof remainingQuota === "number" && (
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex justify-between text-xs">
              <span className="text-slate-600">Sisa Kuota Petani Terbaru</span>
              <span className="font-bold tabular-nums text-slate-900">
                {remainingQuota} sak
              </span>
            </div>
          )}
        </div>

        {/* Bukti Foto */}
        <div className="text-center">
          <p className="text-[11px] font-semibold text-slate-500 mb-2">
            Bukti Foto Serah Terima Tercatat di Sistem
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={receipt.proofPhotoUrl}
            alt="Bukti foto serah terima"
            className="mx-auto max-h-32 rounded-lg border border-slate-200 object-cover"
          />
          <p className="mt-3 text-[10px] text-slate-400">
            Harga di atas adalah HET resmi pemerintah. Laporkan pelanggaran secara anonim di portal SIMPUK.
          </p>
        </div>
      </div>

      <div className="mt-5 flex justify-end gap-2 no-print">
        <button
          type="button"
          onClick={onClose}
          className="h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Selesai
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <Printer className="h-4 w-4" />
          Cetak Struk
        </button>
      </div>
    </Modal>
  );
}

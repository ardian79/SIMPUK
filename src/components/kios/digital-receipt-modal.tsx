"use client";

import { Lock, Printer, Sprout } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { formatDateTimeWIB, formatKg, formatRupiah } from "@/lib/format";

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
      <div className="rounded-xl border border-[#1A1916] bg-white p-5 space-y-4">
        <div className="text-center border-b border-dashed border-[#C7C1B5] pb-4">
          <div className="inline-flex items-center gap-1.5 text-[#166534] font-semibold text-sm">
            <Sprout className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Struk Resmi SIMPUK
          </div>
          <p className="mt-1 font-semibold text-[#1A1916]">{receipt.kiosk.name}</p>
          <p className="text-xs text-[#6E695E]">{receipt.kiosk.address}</p>
        </div>

        <div className="space-y-1.5 text-xs border-b border-dashed border-[#C7C1B5] pb-4">
          <div className="flex justify-between gap-2">
            <span className="text-[#6E695E]">Kode Struk</span>
            <span className="font-mono font-medium text-[#1A1916]">
              {receipt.receiptCode}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#6E695E]">Tanggal &amp; Jam</span>
            <span className="font-medium text-[#1A1916]">
              {formatDateTimeWIB(receipt.createdAt)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#6E695E]">Musim Tanam</span>
            <span className="font-mono text-[#1A1916]">{receipt.seasonYear}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#6E695E]">Nama Petani</span>
            <span className="font-semibold text-[#1A1916]">
              {receipt.farmer.fullName}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#6E695E]">NIK (Tersamar)</span>
            <span className="font-mono text-[#1A1916]">
              {receipt.farmer.maskedNik}
            </span>
          </div>
        </div>

        <div className="space-y-2 text-sm border-b border-dashed border-[#C7C1B5] pb-4">
          <div className="flex justify-between gap-2">
            <span className="font-medium text-[#1A1916]">
              {receipt.fertilizer.name}
            </span>
            <span className="font-semibold tabular-nums text-[#1A1916]">
              {formatKg(receipt.qty)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#524E46]">
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5 text-[#166534]" strokeWidth={1.75} aria-hidden="true" />
              Harga HET Terkunci ({receipt.fertilizer.unit})
            </span>
            <span className="font-medium tabular-nums">
              {formatRupiah(receipt.lockedHetPrice)}
            </span>
          </div>
          <div className="flex justify-between items-baseline pt-2 border-t border-[#E4E0D8]">
            <span className="text-sm font-semibold text-[#1A1916]">Total Bayar</span>
            <span className="text-lg font-semibold tabular-nums text-[#166534]">
              {formatRupiah(receipt.totalPrice)}
            </span>
          </div>
          {typeof remainingQuota === "number" && (
            <div className="rounded-lg border border-[#E4E0D8] bg-[#F7F5F0] px-3 py-2 flex justify-between text-xs">
              <span className="text-[#524E46]">Sisa Kuota Petani Terbaru</span>
              <span className="font-semibold tabular-nums text-[#1A1916]">
                {formatKg(remainingQuota)}
              </span>
            </div>
          )}
        </div>

        <div className="text-center">
          <p className="text-xs text-[#6E695E] mb-2">
            Bukti Foto Serah Terima Tercatat
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={receipt.proofPhotoUrl}
            alt="Bukti foto serah terima"
            className="mx-auto max-h-32 rounded-lg border border-[#E4E0D8] object-cover"
          />
          <p className="mt-3 text-[11px] text-[#6E695E]">
            Harga di atas merupakan HET resmi pemerintah. Laporkan pelanggaran
            secara anonim melalui portal SIMPUK.
          </p>
        </div>
      </div>

      <div className="mt-5 flex justify-end gap-2 no-print">
        <button
          type="button"
          onClick={onClose}
          className="btn-press h-10 rounded-lg border border-[#D6D1C6] bg-white px-4 text-sm font-medium text-[#1A1916] hover:bg-[#EFECE4] cursor-pointer"
        >
          Selesai
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-press inline-flex h-10 items-center gap-2 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
        >
          <Printer className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Cetak Struk
        </button>
      </div>
    </Modal>
  );
}

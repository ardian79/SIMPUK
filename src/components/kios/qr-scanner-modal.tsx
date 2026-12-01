"use client";

import { useEffect, useId, useState } from "react";
import { Camera, AlertCircle } from "lucide-react";
import { Modal } from "@/components/ui/modal";

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onDetected: (token: string) => void;
}

export function QrScannerModal({
  open,
  onClose,
  onDetected,
}: QrScannerModalProps) {
  const rawId = useId();
  const containerId = `qr-reader-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualToken, setManualToken] = useState("");

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let scannerInstance: {
      stop: () => Promise<void>;
      clear: () => void;
      isScanning: boolean;
    } | null = null;

    const startScanner = async () => {
      setCameraError(null);
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;

        const scanner = new Html5Qrcode(containerId);
        scannerInstance = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 230, height: 230 } },
          (decodedText) => {
            const value = decodedText.trim();
            if (value) {
              scanner
                .stop()
                .catch(() => {})
                .finally(() => {
                  onDetected(value);
                  onClose();
                });
            }
          },
          () => {}
        );
      } catch {
        if (!cancelled) {
          setCameraError(
            "Kamera tidak tersedia atau izin kamera ditolak. Masukkan kode token QR secara manual di bawah."
          );
        }
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      if (scannerInstance && scannerInstance.isScanning) {
        scannerInstance
          .stop()
          .then(() => scannerInstance?.clear())
          .catch(() => {});
      }
    };
  }, [open, containerId, onDetected, onClose]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualToken.trim()) {
      onDetected(manualToken.trim());
      setManualToken("");
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Scan Kartu QR Petani"
      description="Arahkan kamera ke kode QR pada Kartu SIMPUK petani."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="overflow-hidden rounded-xl border border-[#E4E0D8] bg-[#1A1916] min-h-[240px] flex items-center justify-center relative">
          <div id={containerId} className="w-full" />
          {cameraError && (
            <div className="p-5 text-center text-[#F7F5F0] space-y-2">
              <Camera className="h-7 w-7 mx-auto text-[#A8A29E]" strokeWidth={1.5} aria-hidden="true" />
              <p className="text-xs text-[#E4E0D8] leading-relaxed">{cameraError}</p>
            </div>
          )}
        </div>

        {cameraError && (
          <div className="flex items-start gap-2 rounded-lg border border-[#92400E]/20 bg-[#FDF6E7] p-3 text-xs text-[#92400E]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <span>
              Untuk demo di desktop, salin token dari Kartu QR petani (contoh{" "}
              <code className="font-mono">QR-TANI-SILO-0001</code>) lalu tempel di bawah.
            </span>
          </div>
        )}

        <form onSubmit={handleManualSubmit} className="space-y-2 border-t border-[#E4E0D8] pt-4">
          <label
            htmlFor="manual-qr-input"
            className="block text-xs font-medium text-[#524E46]"
          >
            Atau masukkan token QR manual
          </label>
          <div className="flex gap-2">
            <input
              id="manual-qr-input"
              type="text"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="QR-TANI-SILO-0001"
              className="h-11 flex-1 rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] px-3.5 font-mono text-sm text-[#1A1916] focus:border-[#166534] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="btn-press h-11 rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
            >
              Gunakan
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

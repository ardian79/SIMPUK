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
          () => {
            // Frame without QR code — ignore
          }
        );
      } catch {
        if (!cancelled) {
          setCameraError(
            "Kamera tidak tersedia atau izin kamera ditolak. Anda dapat memasukkan kode token QR secara manual di bawah ini."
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
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900 min-h-[240px] flex items-center justify-center relative">
          <div id={containerId} className="w-full" />
          {cameraError && (
            <div className="p-5 text-center text-white space-y-2">
              <Camera className="h-8 w-8 mx-auto text-slate-400" />
              <p className="text-xs text-slate-200">{cameraError}</p>
            </div>
          )}
        </div>

        {cameraError && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <span>
              Tips demo desktop: salin <code>qrToken</code> dari Kartu QR petani
              (misal <code>QR-SMPK-SILO-0001</code>) lalu tempel di kolom berikut.
            </span>
          </div>
        )}

        <form onSubmit={handleManualSubmit} className="space-y-2 border-t border-slate-200 pt-4">
          <label
            htmlFor="manual-qr-input"
            className="block text-xs font-semibold text-slate-700"
          >
            Atau Masukkan Token QR Manual
          </label>
          <div className="flex gap-2">
            <input
              id="manual-qr-input"
              type="text"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Contoh: QR-SMPK-SILO-0001"
              className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <button
              type="submit"
              className="h-11 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Gunakan
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

export const ACTIVE_SEASON = "2026-MT1";

export function formatSeasonLabel(season: string): string {
  return season.replace(/-MT\d+$/i, "");
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\u00a0/g, "");
}

export function formatKg(qty: number): string {
  return `${new Intl.NumberFormat("id-ID").format(qty)} kg`;
}

export function getInitials(name: string, fallback = "PT"): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || fallback;
}

export function getShortNickname(fullName?: string | null, fallback = "Petugas"): string {
  if (!fullName) return fallback;
  const trimmed = fullName.trim();
  if (!trimmed) return fallback;
  const words = trimmed.split(/\s+/);
  if (words[0].toLowerCase() === "pengelola" && words.length > 1) {
    const rest = words.slice(1);
    if (rest[0].toUpperCase() === "UD" || rest[0].toUpperCase() === "KIOS") {
      return rest.slice(0, 2).join(" ");
    }
    return rest[0];
  }
  return words[0];
}

export function formatDateTimeWIB(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const formatted = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return `${formatted} WIB`;
}

export function formatDateWIB(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function maskName(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (word.length <= 2) return word[0] + "*";
      if (word.length <= 4) return word.slice(0, 2) + "**";
      return word.slice(0, 4) + "*".repeat(Math.min(word.length - 4, 3));
    })
    .join(" ");
}

export function maskNik(nik: string): string {
  if (nik.length !== 16) return nik;
  return `${nik.slice(0, 6)}******${nik.slice(12)}`;
}

export function generateReceiptCode(): string {
  const now = new Date();
  const wibParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const yyyymmdd = wibParts.replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `TRX-${yyyymmdd}-${rand}`;
}

export function generateTicketCode(): string {
  const now = new Date();
  const year = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
  }).format(now);
  const chars = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `LPR-${year}-${suffix}`;
}

export function generateFarmerQrToken(village: string): string {
  const slug = village
    .replace(/^desa\s+/i, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 4) || "JBR";
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `QR-TANI-${slug}-${rand}`;
}

export const REPORT_CATEGORY_LABELS: Record<string, string> = {
  OVER_HET: "Penjualan di Atas HET",
  HOARDING: "Penimbunan Pupuk",
  FAKE_DATA: "Manipulasi Data Penerima",
  OTHER: "Pelanggaran Lainnya",
};

export const REPORT_STATUS_LABELS: Record<string, string> = {
  DITERIMA: "Diterima",
  VERIFIKASI_LAPANGAN: "Verifikasi Lapangan",
  SELESAI: "Selesai Ditindaklanjuti",
  DITOLAK: "Ditolak",
};

export const ANOMALY_RULE_LABELS: Record<string, string> = {
  HIGH_FREQUENCY: "Frekuensi Transaksi Tinggi",
  ODD_HOURS: "Transaksi di Luar Jam Wajar",
  MAX_QUOTA_BURST: "Penebusan 100% Kuota Sekaligus",
};

export const ANOMALY_SEVERITY_LABELS: Record<string, string> = {
  RED: "Kritis",
  YELLOW: "Peringatan",
};

export const ANOMALY_STATUS_LABELS: Record<string, string> = {
  OPEN: "Terbuka",
  INVESTIGATING: "Dalam Investigasi",
  RESOLVED: "Selesai",
  FALSE_POSITIVE: "Bukan Pelanggaran",
};

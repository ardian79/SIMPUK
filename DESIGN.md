# System & UI/UX Design Document — SIMPUK

**Nama Produk:** SIMPUK (Sistem Monitoring Pupuk Bersubsidi)  
**Versi:** 1.0 (MVP — Agent-Ready Specification)  
**Target Stack:** Next.js 15 (App Router) + TypeScript + PostgreSQL (Lokal) + Prisma ORM + Auth.js v5 + Tailwind CSS + shadcn/ui  

---

## 1. Arsitektur Sistem & Tech Stack

| Lapisan | Teknologi | Alasan & Konfigurasi |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (App Router) + TypeScript | Full-stack monorepo (UI + API Routes) dengan *type-safety* penuh. |
| **Database** | PostgreSQL (Lokal) | Mendukung transaksi ACID (`prisma.$transaction`) untuk mencegah stok minus/kuota ganda. |
| **ORM** | Prisma ORM | Skema relasional deklaratif, migrasi mudah, dan menyediakan Prisma Studio (`npx prisma studio`). |
| **Autentikasi** | Auth.js (NextAuth v5) — Credentials Provider | Login berbasis email & password (`bcryptjs`) dengan sesi JWT yang menyimpan `id`, `role`, dan `kioskId`. |
| **Validasi** | Zod | Validasi input form di client dan payload di server. |
| **Styling & UI** | Tailwind CSS + shadcn/ui + Lucide Icons | Komponen modern, aksesibel, cepat dibangun, dan konsisten. |
| **Visualisasi & QR** | Recharts + `qrcode.react` + `html5-qrcode` | Grafik serapan pupuk di dashboard dan fitur scan/render Kartu QR petani. |
| **Penyimpanan Foto** | Local Filesystem (`public/uploads/`) | Tanpa API key eksternal; foto bukti serah terima & laporan disimpan langsung di server lokal. |

---

## 2. Struktur Direktori Proyek Next.js

```text
simpuk/
├── prisma/
│   ├── schema.prisma              # Definisi 10 tabel PostgreSQL
│   └── seed.ts                    # Data simulasi skenario Desa Silo, Jember
├── public/
│   └── uploads/
│       ├── redemptions/           # Foto bukti serah terima kios (auto-created)
│       └── reports/               # Foto bukti laporan anonim (auto-created)
├── src/
│   ├── app/
│   │   ├── (public)/              # Layout publik tanpa login
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx           # Landing + Cek Kuota NIK + Info HET & Stok Kios
│   │   │   ├── lapor/page.tsx     # Form Whistleblowing Anonim
│   │   │   └── lacak/page.tsx     # Lacak Status Kode Tiket Laporan
│   │   ├── login/page.tsx         # Halaman Login (Admin Dinas & Kios)
│   │   ├── kios/                  # Protected: role === 'KIOS'
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx           # Ringkasan stok & transaksi harian kios
│   │   │   ├── tebus/page.tsx     # Kasir Penebusan (NIK/QR, HET Terkunci, Upload Foto)
│   │   │   └── riwayat/page.tsx   # Riwayat transaksi & mutasi stok kios
│   │   ├── admin/                 # Protected: role === 'ADMIN_DINAS'
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx           # Dashboard statistik, grafik, & ringkasan alert
│   │   │   ├── petani/page.tsx    # CRUD Master Petani (e-RDKK) & Kuota
│   │   │   ├── kios/page.tsx      # CRUD Master Kios & Alokasi Stok Masuk
│   │   │   ├── pupuk/page.tsx     # CRUD Master Pupuk & Pengaturan HET
│   │   │   ├── anomali/page.tsx   # Radar Peringatan Kecurangan
│   │   │   └── laporan/page.tsx   # Tindak Lanjut Tiket Laporan Anonim
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── public/
│   │       │   ├── quota/route.ts             # GET ?nik=...
│   │       │   ├── info/route.ts              # GET HET & stok kios aktif
│   │       │   ├── reports/route.ts           # POST laporan anonim (multipart/form-data)
│   │       │   └── reports/[ticket]/route.ts  # GET lacak tiket
│   │       ├── kios/
│   │       │   ├── lookup/route.ts            # GET ?q=nik_atau_qrToken
│   │       │   ├── redemptions/route.ts       # GET/POST transaksi penebusan atomik
│   │       │   └── stocks/route.ts            # GET stok & mutasi kios login
│   │       └── admin/
│   │           ├── stats/route.ts             # GET KPI & data grafik
│   │           ├── farmers/route.ts           # GET/POST/PATCH master petani & kuota
│   │           ├── kiosks/route.ts            # GET/POST/PATCH master kios & akun kios
│   │           ├── fertilizers/route.ts       # GET/POST/PATCH master pupuk & HET
│   │           ├── stock-in/route.ts          # POST alokasi stok distributor ke kios
│   │           ├── anomalies/route.ts         # GET/PATCH daftar & status anomali
│   │           └── reports/route.ts           # GET/PATCH tindak lanjut laporan anonim
│   ├── components/
│   │   ├── ui/                    # Komponen shadcn/ui
│   │   ├── public/                # Navbar publik, Kartu QR, Tabel HET & Stok
│   │   ├── kios/                  # QR Scanner, Form Kasir, Modal Struk Digital
│   │   └── admin/                 # Sidebar Admin, Grafik Recharts, Badge Anomali
│   ├── lib/
│   │   ├── prisma.ts              # Singleton PrismaClient
│   │   ├── auth.ts                # Konfigurasi Auth.js v5 + callbacks JWT/Session
│   │   ├── upload.ts              # Helper validasi & simpan file ke public/uploads/
│   │   ├── anomaly.ts             # Engine rule-based deteksi anomali (3 aturan)
│   │   └── format.ts              # Formatter Rupiah, WIB, masking NIK/nama, generator kode
│   └── middleware.ts              # Proteksi route /admin/* dan /kios/*
└── .env.example
```

---

## 3. Desain Database (ERD & Skema Prisma)

### 3.1 Ringkasan Relasi (10 Tabel Inti)
* `User` (N) ──> (0..1) `Kiosk`
* `Farmer` (1) ──> (N) `FarmerQuota` <── (1) `Fertilizer`
* `Kiosk` (1) ──> (N) `KioskStock` <── (1) `Fertilizer`
* `Kiosk` (1) ──> (N) `StockMutation` <── (1) `Fertilizer`
* `Redemption` menghubungkan `Kiosk`, `Farmer`, dan `Fertilizer` dengan menyimpan snapshot `lockedHetPrice`.
* `AnomalyAlert` merujuk ke `Kiosk` dan `Redemption`.
* `WhistleblowReport` berdiri independen **tanpa relasi** ke `User` atau `Farmer` (menjamin anonimitas penuh), hanya memiliki relasi opsional ke `Kiosk`.

### 3.2 Spesifikasi Lengkap `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  ADMIN_DINAS
  KIOS
}

enum MutationType {
  IN
  OUT
}

enum AnomalyRuleType {
  HIGH_FREQUENCY
  ODD_HOURS
  MAX_QUOTA_BURST
}

enum AnomalySeverity {
  YELLOW
  RED
}

enum AnomalyStatus {
  OPEN
  INVESTIGATING
  RESOLVED
  FALSE_POSITIVE
}

enum ReportCategory {
  OVER_HET
  HOARDING
  FAKE_DATA
  OTHER
}

enum ReportStatus {
  DITERIMA
  VERIFIKASI_LAPANGAN
  SELESAI
  DITOLAK
}

model User {
  id           String   @id @default(cuid())
  name         String
  email        String   @unique
  passwordHash String
  role         UserRole
  kioskId      String?
  kiosk        Kiosk?   @relation(fields: [kioskId], references: [id])
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Kiosk {
  id                 String              @id @default(cuid())
  code               String              @unique
  name               String
  village            String
  district           String
  address            String
  isActive           Boolean             @default(true)
  users              User[]
  stocks             KioskStock[]
  mutations          StockMutation[]
  redemptions        Redemption[]
  anomalyAlerts      AnomalyAlert[]
  whistleblowReports WhistleblowReport[]
  createdAt          DateTime            @default(now())
  updatedAt          DateTime            @updatedAt
}

model Fertilizer {
  id          String          @id @default(cuid())
  code        String          @unique
  name        String
  hetPrice    Int             // Harga dalam Rupiah per sak (50kg)
  unit        String          @default("Sak (50kg)")
  quotas      FarmerQuota[]
  stocks      KioskStock[]
  mutations   StockMutation[]
  redemptions Redemption[]
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
}

model Farmer {
  id          String        @id @default(cuid())
  nik         String        @unique
  qrToken     String        @unique @default(cuid())
  fullName    String
  village     String
  district    String
  landAreaHa  Float
  commodity   String
  quotas      FarmerQuota[]
  redemptions Redemption[]
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
}

model FarmerQuota {
  id           String     @id @default(cuid())
  farmerId     String
  fertilizerId String
  seasonYear   String     // Default MVP: "2026-MT1"
  allocatedQty Int
  redeemedQty  Int        @default(0)
  farmer       Farmer     @relation(fields: [farmerId], references: [id], onDelete: Cascade)
  fertilizer   Fertilizer @relation(fields: [fertilizerId], references: [id])
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  @@unique([farmerId, fertilizerId, seasonYear])
}

model KioskStock {
  id           String     @id @default(cuid())
  kioskId      String
  fertilizerId String
  currentQty   Int        @default(0)
  kiosk        Kiosk      @relation(fields: [kioskId], references: [id], onDelete: Cascade)
  fertilizer   Fertilizer @relation(fields: [fertilizerId], references: [id])
  updatedAt    DateTime   @updatedAt

  @@unique([kioskId, fertilizerId])
}

model StockMutation {
  id           String       @id @default(cuid())
  kioskId      String
  fertilizerId String
  type         MutationType
  qty          Int
  referenceId  String?      // ID Redemption atau nomor surat jalan distributor
  note         String?
  createdBy    String       // Nama atau ID user pencatat
  kiosk        Kiosk        @relation(fields: [kioskId], references: [id])
  fertilizer   Fertilizer   @relation(fields: [fertilizerId], references: [id])
  createdAt    DateTime     @default(now())
}

model Redemption {
  id             String         @id @default(cuid())
  receiptCode    String         @unique
  kioskId        String
  farmerId       String
  fertilizerId   String
  seasonYear     String
  qty            Int
  lockedHetPrice Int            // Snapshot HET saat transaksi terjadi
  totalPrice     Int
  proofPhotoUrl  String         // Path lokal: /uploads/redemptions/...
  kiosk          Kiosk          @relation(fields: [kioskId], references: [id])
  farmer         Farmer         @relation(fields: [farmerId], references: [id])
  fertilizer     Fertilizer     @relation(fields: [fertilizerId], references: [id])
  anomalyAlerts  AnomalyAlert[]
  createdAt      DateTime       @default(now())
}

model AnomalyAlert {
  id           String          @id @default(cuid())
  kioskId      String
  redemptionId String
  ruleType     AnomalyRuleType
  severity     AnomalySeverity
  message      String
  status       AnomalyStatus   @default(OPEN)
  kiosk        Kiosk           @relation(fields: [kioskId], references: [id])
  redemption   Redemption      @relation(fields: [redemptionId], references: [id])
  createdAt    DateTime        @default(now())
  updatedAt    DateTime        @updatedAt
}

model WhistleblowReport {
  id               String         @id @default(cuid())
  ticketCode       String         @unique
  kioskId          String?
  locationDetail   String
  category         ReportCategory
  description      String
  evidencePhotoUrl String         // Path lokal: /uploads/reports/...
  status           ReportStatus   @default(DITERIMA)
  adminNote        String?
  kiosk            Kiosk?         @relation(fields: [kioskId], references: [id])
  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt
}
```

---

## 4. Kontrak API & Logika Transaksi Inti

### 4.1 Daftar Endpoint API

| Method | Endpoint | Akses | Ringkasan Payload / Respons |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/public/quota?nik=...` | Publik | Return profil petani (nama tersamar), `qrToken`, dan daftar kuota `2026-MT1`. `400` jika NIK bukan 16 digit, `404` jika tidak ada. |
| `GET` | `/api/public/info` | Publik | Return `{ fertilizers, kiosks }` (hanya kios `isActive: true` beserta `stocks`). |
| `POST` | `/api/public/reports` | Publik | `multipart/form-data`: `kioskId?`, `locationDetail`, `category`, `description`, `evidencePhoto`. Return `201` `{ ticketCode }`. |
| `GET` | `/api/public/reports/[ticket]` | Publik | Return detail status tiket, kategori, lokasi, `adminNote`, `createdAt`, `updatedAt`. `404` jika tidak ditemukan. |
| `GET` | `/api/kios/lookup?q=...` | `KIOS` | Cari petani berdasarkan `nik` atau `qrToken`. Return profil lengkap petani & sisa kuota `2026-MT1`. |
| `POST` | `/api/kios/redemptions` | `KIOS` | `multipart/form-data`: `farmerId`, `fertilizerId`, `qty`, `proofPhoto`. Menjalankan transaksi atomik + anomaly check. Return `201` `{ redemption, remainingQuota }`. |
| `GET` | `/api/kios/stocks` | `KIOS` | Return saldo stok kios login & daftar `stockMutations`. |
| `GET` | `/api/admin/stats` | `ADMIN_DINAS` | Return 4 KPI + data grafik distribusi per kios/pupuk + 5 anomali terbaru + 5 laporan terbaru. |
| `GET/POST/PATCH` | `/api/admin/farmers` | `ADMIN_DINAS` | CRUD petani sekaligus upsert `FarmerQuota` musim `2026-MT1`. |
| `GET/POST/PATCH` | `/api/admin/kiosks` | `ADMIN_DINAS` | CRUD kios resmi + pembuatan akun `User` (`role: KIOS`). |
| `GET/POST/PATCH` | `/api/admin/fertilizers` | `ADMIN_DINAS` | CRUD master pupuk & update `hetPrice`. |
| `POST` | `/api/admin/stock-in` | `ADMIN_DINAS` | JSON: `{ kioskId, fertilizerId, qty, note }`. Transaksi atomik tambah `KioskStock` + catat `StockMutation (IN)`. |
| `GET/PATCH` | `/api/admin/anomalies` | `ADMIN_DINAS` | List anomali (filter `status`, `severity`) & update `status`. |
| `GET/PATCH` | `/api/admin/reports` | `ADMIN_DINAS` | List laporan anonim & update `status` + `adminNote`. |

### 4.2 Alur Transaksi Atomik Penebusan (`POST /api/kios/redemptions`)
1. Validasi sesi (`role === 'KIOS'` dan `kioskId` wajib ada).
2. Validasi input `qty` (integer `>= 1`) dan simpan `proofPhoto` ke `public/uploads/redemptions/` melalui `src/lib/upload.ts`.
3. Jalankan `prisma.$transaction(async (tx) => { ... })`:
   * Ambil `Fertilizer` untuk mendapatkan `hetPrice` resmi (abaikan harga dari client).
   * Ambil `FarmerQuota` untuk `(farmerId, fertilizerId, "2026-MT1")`. Cek `allocatedQty - redeemedQty >= qty`. Jika kurang, throw error `400`.
   * Ambil `KioskStock` untuk `(kioskId, fertilizerId)`. Cek `currentQty >= qty`. Jika kurang, throw error `400`.
   * Update `FarmerQuota`: `redeemedQty: { increment: qty }`.
   * Update `KioskStock`: `currentQty: { decrement: qty }`.
   * Buat `Redemption` dengan `receiptCode` unik (`TRX-SMPK-YYYYMMDD-XXXX`), `lockedHetPrice: fertilizer.hetPrice`, `totalPrice: qty * fertilizer.hetPrice`.
   * Buat `StockMutation` dengan `type: 'OUT'`, `qty`, `referenceId: redemption.id`.
4. Setelah transaksi commit, jalankan `evaluateAnomalies(redemption)` dari `src/lib/anomaly.ts` untuk memeriksa 3 aturan (`HIGH_FREQUENCY`, `ODD_HOURS`, `MAX_QUOTA_BURST`) dan membuat record `AnomalyAlert` jika terpenuhi.

---

## 5. Spesifikasi Data Simulasi (`prisma/seed.ts`)

Saat `npx prisma db seed` dijalankan, script harus mengisi data simulasi **Desa Silo, Kabupaten Jember** secara *idempotent* (`upsert`):

1. **Master Pupuk & HET:**
   * `UREA` — Pupuk Urea Subsidi — HET `Rp112.500` / Sak (50kg)
   * `NPK` — Pupuk NPK Phonska Subsidi — HET `Rp115.000` / Sak (50kg)
2. **Master Kios Resmi (2 Kios):**
   * `KIOS-SILO-01` — **UD Tani Makmur Silo** (Desa Silo, Kec. Silo, Jember) — Stok awal: Urea `120` sak, NPK `100` sak.
   * `KIOS-SILO-02` — **Kios Sumber Rejeki Garahan** (Desa Garahan, Kec. Silo, Jember) — Stok awal: Urea `80` sak, NPK `75` sak.
3. **Akun Login Demo (Password seragam: `password123` di-hash `bcryptjs`):**
   * Admin Dinas: `admin@simpuk.id` (`role: ADMIN_DINAS`)
   * Kios 1: `kios.silo@simpuk.id` (`role: KIOS`, terhubung ke `KIOS-SILO-01`)
   * Kios 2: `kios.garahan@simpuk.id` (`role: KIOS`, terhubung ke `KIOS-SILO-02`)
4. **Master Petani e-RDKK (5 Petani di Kecamatan Silo, Musim `2026-MT1`):**
   * `3509120101750001` — **Slamet Riyadi** (Desa Silo, 1.5 Ha, Padi & Kopi) — Kuota: Urea `6`, NPK `6`.
   * `3509120203800002` — **Siti Aminah** (Desa Silo, 1.0 Ha, Kopi) — Kuota: Urea `4`, NPK `5`.
   * `3509120506780003` — **Ahmad Fauzi** (Desa Silo, 2.0 Ha, Padi) — Kuota: Urea `8`, NPK `8`.
   * `3509121011820004` — **Hendro Wibowo** (Desa Garahan, 0.75 Ha, Jagung) — Kuota: Urea `3`, NPK `3`.
   * `3509121504900005` — **Nurul Hidayah** (Desa Garahan, 1.2 Ha, Padi) — Kuota: Urea `5`, NPK `5`.
5. **Contoh Transaksi, Anomali & Laporan Anonim:**
   * 2 transaksi penebusan normal untuk Slamet Riyadi & Siti Aminah (dengan placeholder foto `/uploads/redemptions/sample-bukti.jpg`).
   * 1 contoh **AnomalyAlert** (`ODD_HOURS`, severity `YELLOW`, status `OPEN`) agar radar anomali langsung terlihat di dashboard Admin.
   * 1 contoh **WhistleblowReport** dengan kode tiket `SMPK-2026-0001` (Kategori: `OVER_HET`, Lokasi: `"Dusun Krajan, Desa Silo"`, Deskripsi: `"Oknum menjual NPK Phonska seharga Rp300.000 per sak jauh di atas HET"`, Status: `VERIFIKASI_LAPANGAN`, Catatan Admin: `"Tim pengawas Dinas Pertanian Jember sedang melakukan verifikasi lapangan bersama aparat terkait."`).

---

## 6. Desain UI/UX (Design System)

### 6.1 Tema & Palet Warna (Light Mode — Clean GovTech & Agro)
Mode tampilan difokuskan pada **Light Mode** agar kontras tinggi dan mudah dibaca di luar ruangan (lapangan/kios).

| Fungsi | Warna Tailwind | Hex | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Primary** | `emerald-700` / `emerald-600` | `#047857` / `#059669` | Tombol utama, header, aksen pertanian & kepercayaan. |
| **Background** | `slate-50` | `#F8FAFC` | Latar belakang utama halaman. |
| **Surface / Card** | `white` | `#FFFFFF` | Kartu informasi, tabel, dan form dengan border `slate-200`. |
| **Text Primary** | `slate-900` | `#0F172A` | Judul, angka kuota, harga HET. |
| **Text Muted** | `slate-500` | `#64748B` | Label bantu, timestamp, deskripsi. |
| **Warning / Alert** | `amber-500` (`amber-50` bg) | `#F59E0B` | Peringatan anomali `YELLOW`, status `VERIFIKASI_LAPANGAN`. |
| **Danger / Critical** | `rose-600` (`rose-50` bg) | `#E11D48` | Peringatan anomali `RED`, tombol lapor pelanggaran, error validasi. |

### 6.2 Tipografi & Komponen Kunci
* **Font:** `Plus Jakarta Sans` (via `next/font/google`).
* **Angka & Harga:** Gunakan class `tabular-nums` pada nominal Rupiah dan jumlah sak agar sejajar rapi di tabel.
* **Tombol Aksi di Kios:** Minimal tinggi `44px` (`h-11` atau `h-12`) agar nyaman ditekan di layar sentuh HP.

### 6.3 Tata Letak Halaman Utama
1. **Halaman Publik (`/`):** Navbar atas (Logo SIMPUK + `Cek Kuota`, `Lapor Pelanggaran`, `Lacak Tiket`, `Login Petugas`) → Hero & input 16 digit NIK → Kartu hasil kuota + tombol `Tampilkan Kartu QR` → Dua kolom Papan Info (Kiri: Daftar HET Resmi; Kanan: Tabel Stok Kios Resmi dengan filter desa).
2. **Halaman Kasir Kios (`/kios/tebus`):** Step 1 Identifikasi (Input NIK / Scan QR) → Step 2 Form Penebusan (Dropdown Pupuk, Jumlah Sak, Kotak **HET Terkunci** dengan ikon gembok, Total Otomatis, Upload Foto Bukti) → Step 3 Modal Struk Digital Resmi siap cetak.
3. **Halaman Admin Dinas (`/admin`):** Sidebar kiri (`Dashboard`, `Data Petani`, `Kios & Stok`, `Pupuk & HET`, `Radar Anomali` + badge `OPEN`, `Laporan Anonim` + badge `DITERIMA`) → Area utama dengan 4 Kartu KPI, Grafik Recharts, dan 2 tabel ringkasan terbaru.

---

## 7. Panduan Eksekusi untuk Agent Antigravity

### 7.1 Konfigurasi `.env.example` (PostgreSQL Lokal)
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/simpuk?schema=public"
AUTH_SECRET="ganti-dengan-random-secret-minimal-32-karakter"
NEXTAUTH_URL="http://localhost:3000"
```

### 7.2 Urutan Implementasi yang Direkomendasikan
1. **Inisialisasi Proyek:** Setup Next.js 15 App Router + TypeScript + Tailwind CSS + shadcn/ui + Prisma + Auth.js v5 + Zod + Recharts + `qrcode.react` + `html5-qrcode` + `bcryptjs`.
2. **Database & Seeding:** Salin `prisma/schema.prisma`, jalankan `npx prisma migrate dev --name init`, buat `prisma/seed.ts` (beserta konfigurasi `"prisma": { "seed": "tsx prisma/seed.ts" }` di `package.json`), lalu jalankan `npx prisma db seed`.
3. **Autentikasi & Middleware:** Implementasi Auth.js Credentials (`src/lib/auth.ts`) + proteksi route `/admin/*` dan `/kios/*` di `src/middleware.ts`.
4. **Helper Inti:** Buat `src/lib/upload.ts` (auto-create folder `public/uploads/redemptions` dan `public/uploads/reports`, validasi MIME & ukuran maks 5 MB), `src/lib/anomaly.ts`, dan `src/lib/format.ts`.
5. **Fitur Publik:** Bangun `/`, `/lapor`, dan `/lacak` beserta seluruh API di `/api/public/*`.
6. **Fitur Kios:** Bangun `/kios`, `/kios/tebus` (dengan `prisma.$transaction`), dan `/kios/riwayat` beserta API `/api/kios/*`.
7. **Fitur Admin Dinas:** Bangun `/admin` beserta seluruh halaman CRUD, alokasi stok masuk, radar anomali, dan tindak lanjut laporan anonim.
8. **Verifikasi Akhir:** Uji alur *end-to-end* menggunakan akun demo Desa Silo (`admin@simpuk.id` dan `kios.silo@simpuk.id`, password `password123`) serta pastikan `npm run build` berjalan bersih tanpa error.
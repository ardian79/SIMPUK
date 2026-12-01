# SIMPUK — Sistem Monitoring Pupuk Bersubsidi

**SIMPUK** (*Sistem Monitoring Pupuk Bersubsidi*) adalah aplikasi web *full-stack* untuk mengawasi rantai distribusi, kuota e-RDKK, kepatuhan Harga Eceran Tertinggi (HET), dan pelaporan pelanggaran pupuk bersubsidi secara transparan dan akuntabel.

Proyek ini dikembangkan sebagai **Final Project / Tugas Pertanian Industri Berkelanjutan (PIB)** Universitas Jember, berangkat dari permasalahan nyata penyelewengan pupuk bersubsidi (penjualan di atas HET, manipulasi data penerima, ketidaktransparanan stok, dan ketakutan warga untuk melapor) dengan studi kasus awal di Kecamatan Silo, Kabupaten Jember.

---

## Fitur Utama

### 1. Portal Publik & Petani (Tanpa Login)
* **Landing Page Interaktif (*Single-Page Smooth Scroll*):** Navigasi mulus ke setiap bagian layanan publik tanpa berpindah-pindah halaman.
* **Cek Kuota Mandiri (e-RDKK):** Petani dapat memeriksa alokasi, jumlah tertebus, dan sisa kuota pupuk (dalam satuan **kg**) menggunakan NIK 16 digit, serta mengunduh **Kartu QR Penebusan**.
* **Papan Informasi HET & Stok Kios *Real-Time*:** Menampilkan daftar HET resmi yang terkunci sistem (Urea Rp2.250/kg, NPK Phonska Rp2.300/kg) dan ketersediaan stok di seluruh kios resmi.
* **Whistleblowing 100% Anonim:** Masyarakat dapat melaporkan dugaan pelanggaran (penjualan di atas HET, penimbunan, transaksi fiktif) disertai unggah foto bukti **tanpa login** dan **tanpa menyimpan identitas pelapor** di database.
* **Lacak Tiket Laporan:** Pelapor menerima kode tiket unik (format `LPR-YYYY-XXXX`) untuk memantau status tindak lanjut dari Dinas Pertanian.

### 2. Panel Pengelola Kios Resmi (RBAC: `KIOS`)
* **Kasir Penebusan Terkunci HET:** Harga per kg otomatis dikunci sesuai HET pemerintah sehingga tidak dapat dimanipulasi di kasir.
* **Verifikasi Petani & Transaksi Atomik:** Verifikasi kuota via NIK/QR petani, wajib unggah foto bukti serah terima, penerbitan struk otomatis (`TRX-YYYYMMDD-XXXX`), serta pemotongan kuota petani dan stok kios secara atomik di database.
* **Buku Kas Stok (*Stock Ledger*):** Pemantauan stok masuk (alokasi Dinas) dan stok keluar (penebusan petani) secara kronologis dan transparan.

### 3. Dashboard Admin Dinas / Pengawas (RBAC: `ADMIN_DINAS`)
* **Ringkasan & Statistik Distribusi:** Memantau total distribusi pupuk, status stok kios, dan aktivitas penebusan.
* **Radar Deteksi Anomali Otomatis:** Menandai transaksi mencurigakan secara otomatis—seperti transaksi di luar jam operasional wajar, frekuensi transaksi tinggi, atau penebusan 100% kuota sekaligus—lengkap dengan tingkat risiko (**Tinggi** / **Sedang**) dan status investigasi.
* **Tindak Lanjut Laporan Anonim:** Mengelola tiket *whistleblowing*, memperbarui status penanganan, dan menambahkan catatan verifikasi lapangan yang dapat dilihat pelapor.
* **Manajemen Data Induk:** Mengelola data Petani e-RDKK, Kios Resmi & Alokasi Stok, serta Master Pupuk & HET.

---

## Teknologi yang Digunakan

| Kategori | Teknologi |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router) |
| **Bahasa** | TypeScript |
| **Styling** | Tailwind CSS |
| **Database** | PostgreSQL |
| **ORM** | Prisma ORM |
| **Autentikasi & Keamanan** | RBAC (Role-Based Access Control), `bcryptjs` |
| **Penyimpanan Media** | Penyimpanan lokal (`public/uploads/redemptions/` & `public/uploads/reports/`) |

---

## Struktur Direktori Utama

```text
simpuk/
├── prisma/
│   ├── schema.prisma        # Definisi 10 tabel inti & relasi PostgreSQL
│   ├── migrations/          # Riwayat migrasi database
│   └── seed.ts              # Data awal simulasi (kios, petani, transaksi, anomali, laporan)
├── public/
│   ├── images/              # Aset gambar landing page, logo, dan halaman login
│   └── uploads/             # Foto bukti penebusan kios & bukti laporan anonim
├── src/
│   ├── app/                 # Halaman App Router (Publik, Login, /kios, /admin) & API Routes
│   ├── components/          # Komponen UI (Navbar, Sidebar, Tabel, Modal, Form)
│   └── lib/                 # Prisma client, utilitas autentikasi, validasi, & deteksi anomali
├── .env                     # Konfigurasi environment lokal (tidak di-commit ke Git)
├── PRD.md                   # Product Requirements Document
└── DESIGN.md                # Spesifikasi arsitektur & desain sistem
```

---

## Prasyarat Instalasi

Pastikan perangkat sudah terpasang:
* **Node.js** versi 18 atau terbaru (`node -v`)
* **npm** (`npm -v`)
* **PostgreSQL** versi 14 atau terbaru (disarankan dengan pgAdmin 4)

---

## Cara Menjalankan Proyek Secara Lokal

### 1. Clone Repository
```bash
git clone [https://github.com/USERNAME_KAMU/simpuk.git](https://github.com/USERNAME_KAMU/simpuk.git)
cd simpuk
```

### 2. Buat Database PostgreSQL
Buka pgAdmin atau terminal `psql`, lalu buat database kosong bernama **`SIMPUK`** (perhatikan huruf kapital karena PostgreSQL bersifat *case-sensitive*):
```sql
CREATE DATABASE "SIMPUK";
```

### 3. Konfigurasi Environment (`.env`)
Buat file `.env` di *root* folder proyek (sejajar dengan `package.json`), lalu salin konfigurasi berikut dan sesuaikan `PASSWORD_POSTGRES` dengan password PostgreSQL lokal Anda:

```env
DATABASE_URL="postgresql://postgres:PASSWORD_POSTGRES@localhost:5432/SIMPUK?schema=public"
AUTH_SECRET="simpuk-dev-secret-key-2026"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Install Dependensi
```bash
npm install
```

### 5. Migrasi Database & Jalankan Seed
Jalankan perintah berikut untuk membuat seluruh tabel di PostgreSQL dan mengisi data simulasi awal:
```bash
npx prisma migrate dev
npx prisma db seed
```

### 6. Jalankan Server Pengembangan
```bash
npm run dev
```
Buka browser dan akses **`http://localhost:3000`**.

---

## Akun & Data Demo untuk Pengujian

Seluruh akun demo menggunakan password yang sama: **`password123`**

| Peran | Email | Password | Akses |
| :--- | :--- | :--- | :--- |
| **Admin Dinas** | `admin@simpuk.id` | `password123` | `/admin` (Dashboard, Anomali, Laporan, Master Data) |
| **Pengelola Kios (Silo)** | `kios.silo@simpuk.id` | `password123` | `/kios` (Kasir Penebusan & Mutasi Stok) |
| **Pengelola Kios (Garahan)** | `kios.garahan@simpuk.id` | `password123` | `/kios` (Kasir Penebusan & Mutasi Stok) |

### Data Pengujian Portal Publik
* **Contoh NIK Petani (Cek Kuota / Kasir):**
  * `3509120101750001` — Slamet Riyadi (Desa Silo)
  * `3509120203800002` — Siti Aminah (Desa Silo)
  * `3509120506780003` — Ahmad Fauzi (Desa Silo)
  * `3509121011820004` — Hendro Wibowo (Desa Garahan)
  * `3509121504900005` — Nurul Hidayah (Desa Garahan)
* **Contoh Kode Tiket Lacak Laporan:** `LPR-2026-0001`

---

## Perintah Berguna Lainnya

```bash
# Membuka GUI database di browser (Prisma Studio)
npx prisma studio

# Reset database dan jalankan ulang seed dari awal
npx prisma migrate reset

# Mengecek build produksi
npm run build
```

---

## Lisensi & Kredit

**Final Project Pertanian Industri Berkelanjutan (PIB)** — Universitas Jember (2026).
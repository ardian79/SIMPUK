# Product Requirements Document (PRD) — SIMPUK

**Nama Produk:** SIMPUK (Sistem Monitoring Pupuk Bersubsidi)  
**Versi:** 1.0 (MVP — Agent-Ready Specification)  
**Konteks Proyek:** Solusi Pertanian Industrial Berkelanjutan (PIB) — Studi Kasus Pilot Project Desa Silo, Kabupaten Jember  
**Target Stack:** Next.js 15 (App Router), TypeScript, PostgreSQL (Lokal), Prisma ORM, Auth.js v5, Tailwind CSS, shadcn/ui  

---

## 1. Ringkasan Eksekutif & Latar Belakang Masalah

Distribusi pupuk bersubsidi di Kabupaten Jember (khususnya kasus nyata di Desa Silo) menghadapi tiga celah sistemik yang merugikan petani dan merusak ekosistem Pertanian Industrial Berkelanjutan:
1. **Manipulasi & Pemalsuan Data Penerima:** Pendataan manual melalui perantara tingkat desa/RT rentan dimanipulasi sehingga kuota petani resmi dialihkan ke pihak tidak berhak.
2. **Penjualan di Atas HET & Pengalihan Stok Kios:** Pupuk subsidi dijual jauh di atas Harga Eceran Tertinggi (HET) pemerintah (hingga Rp250.000–Rp400.000/sak) tanpa pencatatan stok keluar-masuk yang transparan.
3. **Lemahnya Pengawasan & Kebocoran Identitas Pelapor:** Pelapor pelanggaran rentan mengalami intimidasi karena identitas tidak terlindungi, dan tindak lanjut laporan sering kali tidak transparan.

**SIMPUK** hadir sebagai aplikasi web pelacakan rantai pasok (*supply chain traceability*) yang memotong peran perantara, mengunci harga HET pada level sistem, mendeteksi transaksi anomali secara otomatis, dan menyediakan kanal pelaporan anonim yang transparan.

---

## 2. Tujuan Produk & Metrik Keberhasilan (MVP)

* **Transparansi Kuota & Harga:** 100% petani dapat memeriksa sisa kuota e-RDKK dan harga HET resmi tanpa perlu login.
* **Akuntabilitas Transaksi:** 100% penebusan di kios resmi tercatat secara atomik (mengurangi kuota petani dan stok kios bersamaan) dengan harga terkunci sesuai HET serta wajib menyertakan foto bukti serah terima.
* **Deteksi Dini Kecurangan:** Sistem otomatis menandai transaksi mencurigakan (*rule-based anomaly detection*) di dashboard pengawas.
* **Perlindungan Pelapor:** 0 data identitas pribadi pelapor tersimpan di database pada modul *whistleblowing*.

---

## 3. Aktor & Hak Akses (RBAC)

| Aktor | Autentikasi | Role di DB | Deskripsi & Tanggung Jawab Utama |
| :--- | :--- | :--- | :--- |
| **Petani / Publik** | **Tanpa Login** | *(Publik)* | Cek sisa kuota mandiri via NIK, menampilkan/mengunduh Kartu QR, melihat daftar HET & stok kios resmi, mengirim laporan pelanggaran anonim, dan melacak status tiket laporan. |
| **Pengelola Kios Resmi** | **Wajib Login** | `KIOS` | Melihat saldo & mutasi stok kiosnya, memproses penebusan pupuk petani (scan QR/input NIK, upload bukti foto, cetak struk digital HET terkunci), dan melihat riwayat transaksi kiosnya. |
| **Admin Dinas / Pengawas** | **Wajib Login** | `ADMIN_DINAS` | Mengelola master petani (e-RDKK) & kuota, master kios resmi, master pupuk & HET, mencatat alokasi stok masuk ke kios, memantau radar peringatan anomali, dan menindaklanjuti tiket laporan anonim. |

> **Catatan Arsitektur Sosial:** Aktor "Ketua RT" atau perantara desa sengaja **tidak disediakan** dalam sistem untuk memutus rantai manipulasi data penerima.

---

## 4. Batasan Ruang Lingkup (Scope)

### 4.1 In-Scope (MVP — Wajib Dibangun)
1. **Portal Transparansi Publik:** Pencarian kuota via NIK + tampilan Kartu QR petani, tabel HET resmi, dan papan stok *real-time* per kios.
2. **Whistleblowing Anonim & Pelacakan Tiket:** Form laporan pelanggaran dengan upload bukti foto (lokal) tanpa login, menghasilkan kode tiket unik (`SMPK-YYYY-XXXX`), dan halaman cek status tiket.
3. **Modul Kasir & Stok Kios:** Dashboard stok kios, form penebusan dengan validasi kuota & stok, harga HET terkunci (*read-only*), wajib upload foto bukti serah terima, dan tampilan struk digital siap cetak.
4. **Dashboard Admin Dinas:** CRUD Master Petani (e-RDKK) + Kuota, CRUD Master Kios + Akun Kios, CRUD Master Pupuk/HET, input distribusi stok ke kios, panel Radar Anomali (*rule-based*), dan panel Tindak Lanjut Laporan Anonim.
5. **Data Simulasi (*Seeding*):** Skenario siap demo berlokasi di Desa Silo, Jember (musim aktif default: `2026-MT1`).

### 4.2 Out-of-Scope (Phase 2 — Future Roadmap)
* Integrasi API langsung ke Dukcapil dan e-RDKK Kementerian Pertanian.
* Autentikasi biometrik sidik jari atau *liveness detection* + GPS geotagging ketat.
* Notifikasi WhatsApp Gateway otomatis ke nomor petani setiap kali kuota terpotong.
* Deteksi anomali berbasis *Machine Learning*.
* Penyimpanan media berbasis *cloud* (S3/Supabase Storage).

---

## 5. Spesifikasi Kebutuhan Fungsional & Kriteria Penerimaan

### Modul 1: Portal Transparansi Publik (Tanpa Login)

#### FR-1.1 Cek Kuota Mandiri & Kartu QR (`/`)
* **Input:** 16 digit NIK numerik (`^\d{16}$`).
* **Proses:**
  * Mencari petani berdasarkan NIK di database untuk musim aktif (`2026-MT1`).
  * Jika ditemukan, tampilkan: Nama petani **disamarkan sebagian** untuk privasi publik (contoh: `Slamet Riyadi` → `Slam** Riya**`), Desa/Kecamatan, Luas Lahan (Ha), Komoditas, dan tabel rincian kuota (`Alokasi`, `Sudah Ditebus`, `Sisa Kuota`, serta *progress bar*).
  * Tersedia tombol **"Tampilkan Kartu QR"** yang membuka modal berisi QR Code dari `qrToken` (bukan NIK mentah), nama lengkap, desa, dan tombol **"Cetak / Simpan Kartu"**.
* **Pesan Error Standar:**
  * Format salah: `"NIK harus terdiri dari tepat 16 digit angka."`
  * Tidak ditemukan: `"Data petani dengan NIK tersebut tidak terdaftar di e-RDKK musim tanam 2026-MT1."`

#### FR-1.2 Papan Info HET & Stok Kios (`/`)
* **Tampilan:**
  * **Kartu Daftar HET Resmi:** Menampilkan semua jenis pupuk, satuan (`Sak (50kg)`), dan harga HET resmi dalam format Rupiah (`Rp112.500`).
  * **Tabel Stok Kios Resmi:** Menampilkan daftar kios aktif (`isActive = true`), Desa/Kecamatan, dan jumlah stok tersedia saat ini per jenis pupuk. Tersedia filter pencarian berdasarkan nama kios atau desa.

---

### Modul 2: Whistleblowing Anonim & Pelacakan Tiket (Tanpa Login)

#### FR-2.1 Kirim Laporan Pelanggaran (`/lapor`)
* **Field Form:**
  * `kioskId` (Opsional — dropdown daftar kios resmi + opsi `"Oknum Luar Kios / Tidak Diketahui"`).
  * `locationDetail` (Wajib, min 5 karakter, maks 200 karakter — contoh: `"Dusun Krajan, Desa Silo"`).
  * `category` (Wajib — pilihan: `OVER_HET` ["Penjualan di Atas HET"], `HOARDING` ["Penimbunan Pupuk"], `FAKE_DATA` ["Manipulasi Data Penerima"], `OTHER` ["Pelanggaran Lainnya"]).
  * `description` (Wajib, min 20 karakter, maks 1000 karakter).
  * `evidencePhoto` (Wajib — file gambar `.jpg`, `.jpeg`, `.png`, `.webp`, maks 5 MB).
* **Aturan Privasi:** Dilarang keras menambahkan field nama, NIK, nomor HP, atau email pelapor di form maupun database.
* **Output Sukses:** Menampilkan layar konfirmasi berisi **Kode Tiket Unik** (format `SMPK-2026-XXXX`, misal `SMPK-2026-0042`), tombol **"Salin Kode Tiket"**, dan peringatan agar pelapor menyimpan kode tersebut.

#### FR-2.2 Lacak Status Tiket (`/lacak`)
* **Input:** Kode tiket (*case-insensitive*, otomatis di-trim dan di-uppercase).
* **Output:** Menampilkan timeline status (`DITERIMA` → `VERIFIKASI_LAPANGAN` → `SELESAI` / `DITOLAK`), kategori, lokasi, tanggal lapor, tanggal pembaruan terakhir, dan `adminNote` (catatan publik dari Admin Dinas).
* **Pesan Error:** `"Kode tiket tidak ditemukan. Pastikan kode yang Anda masukkan sudah benar."`

---

### Modul 3: Operasional Pengelola Kios (`role: KIOS`)

#### FR-3.1 Dashboard Kios (`/kios`)
* Menampilkan kartu saldo stok saat ini untuk setiap jenis pupuk milik kios yang sedang login (`session.user.kioskId`).
* Menampilkan ringkasan transaksi hari ini (jumlah transaksi & total sak tersalurkan) serta tombol cepat menuju `/kios/tebus`.

#### FR-3.2 Kasir Penebusan Pupuk (`/kios/tebus`)
* **Langkah 1 — Identifikasi Petani:**
  * Petugas dapat mengetik 16 digit NIK **atau** menekan tombol **"Scan QR Petani"** (menggunakan kamera via `html5-qrcode`) yang membaca `qrToken`.
  * Sistem menampilkan profil lengkap petani dan daftar sisa kuota pada musim `2026-MT1`.
* **Langkah 2 — Input Penebusan:**
  * Pilih jenis pupuk (`fertilizerId`).
  * Input jumlah sak (`qty`, integer `>= 1`).
  * **Harga HET Terkunci:** Field harga satuan bersifat *read-only* (diambil dari `fertilizers.hetPrice` di server, bukan dari input client). Total harga ditampilkan otomatis (`qty * hetPrice`).
  * **Upload Bukti Foto:** Wajib unggah/ambil foto serah terima bersama petani (`.jpg`/`.jpeg`/`.png`/`.webp`, maks 5 MB).
* **Validasi Ketat (Server-Side):**
  * Jika `qty > (allocatedQty - redeemedQty)`: Tolak dengan error `"Jumlah penebusan melebihi sisa kuota petani."`
  * Jika `qty > kioskStock.currentQty`: Tolak dengan error `"Stok pupuk di kios tidak mencukupi."`
* **Langkah 3 — Struk Digital:**
  * Setelah transaksi tersimpan, tampilkan modal **Struk Digital Resmi SIMPUK** berisi: Kode Struk (`TRX-SMPK-YYYYMMDD-XXXX`), tanggal/jam WIB, nama & alamat kios, nama petani & NIK tersamar, jenis pupuk, jumlah sak, harga HET terkunci, total bayar, sisa kuota terbaru, dan tombol **"Cetak Struk"** (`window.print()`).

#### FR-3.3 Riwayat Transaksi & Mutasi Stok (`/kios/riwayat`)
* Tab 1: Daftar transaksi penebusan kios (dilengkapi tombol lihat foto bukti & cetak ulang struk).
* Tab 2: Buku kas mutasi stok (`IN` dari Dinas/Distributor dan `OUT` ke Petani).

---

### Modul 4: Dashboard Admin Dinas (`role: ADMIN_DINAS`)

#### FR-4.1 Dashboard Ringkasan (`/admin`)
* **4 Kartu KPI:** Total Petani Terdaftar, Total Pupuk Tersalurkan (Sak), Jumlah Anomali Aktif (`status: OPEN`), dan Jumlah Laporan Anonim Baru (`status: DITERIMA`).
* **Grafik Distribusi (Recharts):** Bar chart perbandingan total stok tersedia vs total tersalurkan per jenis pupuk / per kios.
* **Tabel Ringkasan Cepat:** 5 Anomali Terbaru dan 5 Laporan Anonim Terbaru.

#### FR-4.2 Manajemen Master Petani & Kuota (`/admin/petani`)
* Tabel daftar petani dengan pencarian NIK/nama dan filter desa.
* Form tambah/edit petani sekaligus mengatur alokasi kuota (`allocatedQty`) untuk tiap jenis pupuk pada musim `2026-MT1`.

#### FR-4.3 Manajemen Kios & Alokasi Stok Masuk (`/admin/kios`)
* Daftar kios resmi beserta ringkasan stok saat ini.
* Form tambah kios baru (sekaligus opsi membuat akun login `role: KIOS` untuk kios tersebut).
* **Modal "Alokasi Stok Masuk":** Admin memilih kios, jenis pupuk, jumlah sak (`>= 1`), dan nomor surat jalan/catatan. Saat disimpan, sistem secara atomik menambah `kiosk_stocks.currentQty` dan mencatat `stock_mutations (type: IN)`.

#### FR-4.4 Manajemen Pupuk & HET (`/admin/pupuk`)
* Daftar master pupuk dan form tambah/edit harga HET resmi (`hetPrice`).
* Perubahan HET hanya berlaku untuk transaksi **baru** dan tidak mengubah riwayat transaksi lama.

#### FR-4.5 Radar Deteksi Anomali (`/admin/anomali`)
* Daftar seluruh peringatan anomali otomatis dengan filter status (`OPEN`, `INVESTIGATING`, `RESOLVED`, `FALSE_POSITIVE`) dan tingkat keparahan (`YELLOW`, `RED`).
* Admin dapat melihat detail transaksi pemicu beserta foto bukti serah terima, lalu mengubah status penanganannya.
* **3 Aturan Deteksi Anomali Otomatis (Dievaluasi setiap kali transaksi penebusan berhasil):**
  1. `HIGH_FREQUENCY` (`severity: RED`): Kios mencatat `>= 5` transaksi dalam rentang waktu `5 menit` terakhir (indikasi input fiktif massal).
  2. `ODD_HOURS` (`severity: YELLOW`): Transaksi dilakukan di luar jam operasional wajar, yakni antara pukul `21:00` hingga `05:00` WIB.
  3. `MAX_QUOTA_BURST` (`severity: YELLOW`): Seorang petani menebus `100%` alokasi kuotanya sekaligus dalam 1 transaksi dengan jumlah `>= 5 sak`.

#### FR-4.6 Tindak Lanjut Laporan Anonim (`/admin/laporan`)
* Daftar seluruh tiket laporan anonim dengan filter status dan kategori.
* Admin dapat membuka detail laporan, melihat foto bukti pelanggaran, mengubah status (`DITERIMA` → `VERIFIKASI_LAPANGAN` → `SELESAI` / `DITOLAK`), dan mengisi `adminNote` yang akan tampil di halaman pelacakan publik (`/lacak`).

---

## 6. Kebutuhan Non-Fungsional (NFR)

1. **Integritas Data (ACID):** Seluruh operasi penebusan dan alokasi stok wajib menggunakan `prisma.$transaction()` agar tidak pernah terjadi kondisi stok negatif atau kuota terpotong ganda.
2. **Keamanan & Proteksi Route:**
   * Password di-hash menggunakan `bcryptjs` (salt rounds: 10).
   * Middleware Next.js wajib memblokir akses `/admin/*` bagi selain `ADMIN_DINAS`, dan `/kios/*` bagi selain `KIOS`.
   * Validasi tipe MIME dan ukuran file (maks 5 MB) dilakukan di sisi server sebelum menulis ke `public/uploads/`.
3. **Responsivitas:** Halaman publik (`/`, `/lapor`, `/lacak`) dan kasir kios (`/kios/tebus`) wajib responsif (*mobile-first*) agar nyaman dipakai di layar ponsel.
4. **Bahasa & Lokalisasi:** Seluruh teks UI, label, pesan validasi, dan format mata uang (`Rp`) serta tanggal menggunakan Bahasa Indonesia (zona waktu `Asia/Jakarta` / WIB).
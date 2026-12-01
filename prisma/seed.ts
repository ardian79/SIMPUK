import {
  PrismaClient,
  UserRole,
  MutationType,
  AnomalyRuleType,
  AnomalySeverity,
  AnomalyStatus,
  ReportCategory,
  ReportStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();
const DEFAULT_SEASON = "2026-MT1";

// Minimal valid 1x1 JPEG bytes (fallback placeholder photo for demo)
const SAMPLE_JPEG_BASE64 =
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";

function ensureSampleUploads() {
  const redemptionsDir = path.join(process.cwd(), "public", "uploads", "redemptions");
  const reportsDir = path.join(process.cwd(), "public", "uploads", "reports");

  fs.mkdirSync(redemptionsDir, { recursive: true });
  fs.mkdirSync(reportsDir, { recursive: true });

  const sampleRedemptionPath = path.join(redemptionsDir, "sample-bukti.jpg");
  if (!fs.existsSync(sampleRedemptionPath)) {
    fs.writeFileSync(sampleRedemptionPath, Buffer.from(SAMPLE_JPEG_BASE64, "base64"));
  }

  const sampleReportPath = path.join(reportsDir, "sample-laporan.jpg");
  if (!fs.existsSync(sampleReportPath)) {
    fs.writeFileSync(sampleReportPath, Buffer.from(SAMPLE_JPEG_BASE64, "base64"));
  }
}

async function main() {
  console.log("Memulai seeding data SIMPUK (Satuan kg — 1 sak = 50 kg)...");
  ensureSampleUploads();

  // 1. Master Pupuk & HET per kg (Rp112.500 / 50kg = Rp2.250/kg; Rp115.000 / 50kg = Rp2.300/kg)
  const urea = await prisma.fertilizer.upsert({
    where: { code: "UREA" },
    update: {
      name: "Pupuk Urea Subsidi",
      hetPrice: 2250,
      unit: "kg",
    },
    create: {
      code: "UREA",
      name: "Pupuk Urea Subsidi",
      hetPrice: 2250,
      unit: "kg",
    },
  });

  const npk = await prisma.fertilizer.upsert({
    where: { code: "NPK" },
    update: {
      name: "Pupuk NPK Phonska Subsidi",
      hetPrice: 2300,
      unit: "kg",
    },
    create: {
      code: "NPK",
      name: "Pupuk NPK Phonska Subsidi",
      hetPrice: 2300,
      unit: "kg",
    },
  });

  // 2. Master Kios Resmi
  const kiosSilo = await prisma.kiosk.upsert({
    where: { code: "KIOS-SILO-01" },
    update: {
      name: "UD Tani Makmur Silo",
      village: "Desa Silo",
      district: "Kec. Silo",
      address: "Jl. Raya Silo No. 14, Dusun Krajan, Desa Silo, Kec. Silo, Kab. Jember",
      isActive: true,
    },
    create: {
      code: "KIOS-SILO-01",
      name: "UD Tani Makmur Silo",
      village: "Desa Silo",
      district: "Kec. Silo",
      address: "Jl. Raya Silo No. 14, Dusun Krajan, Desa Silo, Kec. Silo, Kab. Jember",
      isActive: true,
    },
  });

  const kiosGarahan = await prisma.kiosk.upsert({
    where: { code: "KIOS-SILO-02" },
    update: {
      name: "Kios Sumber Rejeki Garahan",
      village: "Desa Garahan",
      district: "Kec. Silo",
      address: "Jl. Raya Garahan No. 8, Desa Garahan, Kec. Silo, Kab. Jember",
      isActive: true,
    },
    create: {
      code: "KIOS-SILO-02",
      name: "Kios Sumber Rejeki Garahan",
      village: "Desa Garahan",
      district: "Kec. Silo",
      address: "Jl. Raya Garahan No. 8, Desa Garahan, Kec. Silo, Kab. Jember",
      isActive: true,
    },
  });

  // Stok awal kios dalam kg (120 sak = 6000 kg, 100 sak = 5000 kg, 80 sak = 4000 kg, 75 sak = 3750 kg)
  const initialStocks = [
    { kiosk: kiosSilo, fertilizer: urea, qty: 6000, ref: "SJ-DIST-2026-001" },
    { kiosk: kiosSilo, fertilizer: npk, qty: 5000, ref: "SJ-DIST-2026-002" },
    { kiosk: kiosGarahan, fertilizer: urea, qty: 4000, ref: "SJ-DIST-2026-003" },
    { kiosk: kiosGarahan, fertilizer: npk, qty: 3750, ref: "SJ-DIST-2026-004" },
  ];

  for (const s of initialStocks) {
    const existingStock = await prisma.kioskStock.findUnique({
      where: {
        kioskId_fertilizerId: {
          kioskId: s.kiosk.id,
          fertilizerId: s.fertilizer.id,
        },
      },
    });
    if (!existingStock) {
      await prisma.kioskStock.create({
        data: {
          kioskId: s.kiosk.id,
          fertilizerId: s.fertilizer.id,
          currentQty: s.qty,
        },
      });
    }

    const existingMutation = await prisma.stockMutation.findFirst({
      where: { referenceId: s.ref },
    });
    if (!existingMutation) {
      await prisma.stockMutation.create({
        data: {
          kioskId: s.kiosk.id,
          fertilizerId: s.fertilizer.id,
          type: MutationType.IN,
          qty: s.qty,
          referenceId: s.ref,
          note: `Alokasi stok awal Musim Tanam ${DEFAULT_SEASON} - ${s.kiosk.name}`,
          createdBy: "Admin Dinas Pertanian Jember",
        },
      });
    }
  }

  // 3. Akun Login Demo (password: password123)
  const passwordHash = await bcrypt.hash("password123", 10);

  await prisma.user.upsert({
    where: { email: "admin@simpuk.id" },
    update: {
      name: "Admin Dinas Pertanian Jember",
      role: UserRole.ADMIN_DINAS,
      kioskId: null,
      passwordHash,
    },
    create: {
      name: "Admin Dinas Pertanian Jember",
      email: "admin@simpuk.id",
      passwordHash,
      role: UserRole.ADMIN_DINAS,
      kioskId: null,
    },
  });

  await prisma.user.upsert({
    where: { email: "kios.silo@simpuk.id" },
    update: {
      name: "Pengelola UD Tani Makmur Silo",
      role: UserRole.KIOS,
      kioskId: kiosSilo.id,
      passwordHash,
    },
    create: {
      name: "Pengelola UD Tani Makmur Silo",
      email: "kios.silo@simpuk.id",
      passwordHash,
      role: UserRole.KIOS,
      kioskId: kiosSilo.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "kios.garahan@simpuk.id" },
    update: {
      name: "Pengelola Kios Sumber Rejeki Garahan",
      role: UserRole.KIOS,
      kioskId: kiosGarahan.id,
      passwordHash,
    },
    create: {
      name: "Pengelola Kios Sumber Rejeki Garahan",
      email: "kios.garahan@simpuk.id",
      passwordHash,
      role: UserRole.KIOS,
      kioskId: kiosGarahan.id,
    },
  });

  // 4. Master Petani e-RDKK (Kuota dalam kg: 1 sak = 50 kg)
  const farmersData = [
    {
      nik: "3509120101750001",
      qrToken: "QR-SMPK-SILO-0001",
      fullName: "Slamet Riyadi",
      village: "Desa Silo",
      district: "Kec. Silo",
      landAreaHa: 1.5,
      commodity: "Padi & Kopi",
      ureaQuota: 300, // 6 sak
      npkQuota: 300,  // 6 sak
    },
    {
      nik: "3509120203800002",
      qrToken: "QR-SMPK-SILO-0002",
      fullName: "Siti Aminah",
      village: "Desa Silo",
      district: "Kec. Silo",
      landAreaHa: 1.0,
      commodity: "Kopi",
      ureaQuota: 200, // 4 sak
      npkQuota: 250,  // 5 sak
    },
    {
      nik: "3509120506780003",
      qrToken: "QR-SMPK-SILO-0003",
      fullName: "Ahmad Fauzi",
      village: "Desa Silo",
      district: "Kec. Silo",
      landAreaHa: 2.0,
      commodity: "Padi",
      ureaQuota: 400, // 8 sak
      npkQuota: 400,  // 8 sak
    },
    {
      nik: "3509121011820004",
      qrToken: "QR-SMPK-GRHN-0004",
      fullName: "Hendro Wibowo",
      village: "Desa Garahan",
      district: "Kec. Silo",
      landAreaHa: 0.75,
      commodity: "Jagung",
      ureaQuota: 150, // 3 sak
      npkQuota: 150,  // 3 sak
    },
    {
      nik: "3509121504900005",
      qrToken: "QR-SMPK-GRHN-0005",
      fullName: "Nurul Hidayah",
      village: "Desa Garahan",
      district: "Kec. Silo",
      landAreaHa: 1.2,
      commodity: "Padi",
      ureaQuota: 250, // 5 sak
      npkQuota: 250,  // 5 sak
    },
  ];

  const createdFarmers: Record<string, { id: string; fullName: string }> = {};

  for (const f of farmersData) {
    const farmer = await prisma.farmer.upsert({
      where: { nik: f.nik },
      update: {
        fullName: f.fullName,
        village: f.village,
        district: f.district,
        landAreaHa: f.landAreaHa,
        commodity: f.commodity,
      },
      create: {
        nik: f.nik,
        qrToken: f.qrToken,
        fullName: f.fullName,
        village: f.village,
        district: f.district,
        landAreaHa: f.landAreaHa,
        commodity: f.commodity,
      },
    });

    createdFarmers[f.nik] = farmer;

    await prisma.farmerQuota.upsert({
      where: {
        farmerId_fertilizerId_seasonYear: {
          farmerId: farmer.id,
          fertilizerId: urea.id,
          seasonYear: DEFAULT_SEASON,
        },
      },
      update: { allocatedQty: f.ureaQuota },
      create: {
        farmerId: farmer.id,
        fertilizerId: urea.id,
        seasonYear: DEFAULT_SEASON,
        allocatedQty: f.ureaQuota,
        redeemedQty: 0,
      },
    });

    await prisma.farmerQuota.upsert({
      where: {
        farmerId_fertilizerId_seasonYear: {
          farmerId: farmer.id,
          fertilizerId: npk.id,
          seasonYear: DEFAULT_SEASON,
        },
      },
      update: { allocatedQty: f.npkQuota },
      create: {
        farmerId: farmer.id,
        fertilizerId: npk.id,
        seasonYear: DEFAULT_SEASON,
        allocatedQty: f.npkQuota,
        redeemedQty: 0,
      },
    });
  }

  // 5. Contoh 2 Transaksi Penebusan (100 kg = 2 sak) & 1 AnomalyAlert
  const slamet = createdFarmers["3509120101750001"];
  const siti = createdFarmers["3509120203800002"];

  const trx1Code = "TRX-SMPK-20260301-0001";
  const existingTrx1 = await prisma.redemption.findUnique({
    where: { receiptCode: trx1Code },
  });

  if (!existingTrx1 && slamet) {
    const qty1 = 100; // 2 sak = 100 kg
    const trx1 = await prisma.redemption.create({
      data: {
        receiptCode: trx1Code,
        kioskId: kiosSilo.id,
        farmerId: slamet.id,
        fertilizerId: urea.id,
        seasonYear: DEFAULT_SEASON,
        qty: qty1,
        lockedHetPrice: urea.hetPrice,
        totalPrice: qty1 * urea.hetPrice,
        proofPhotoUrl: "/uploads/redemptions/sample-bukti.jpg",
        createdAt: new Date("2026-03-01T02:15:00.000Z"),
      },
    });

    await prisma.farmerQuota.update({
      where: {
        farmerId_fertilizerId_seasonYear: {
          farmerId: slamet.id,
          fertilizerId: urea.id,
          seasonYear: DEFAULT_SEASON,
        },
      },
      data: { redeemedQty: { increment: qty1 } },
    });

    await prisma.kioskStock.update({
      where: {
        kioskId_fertilizerId: {
          kioskId: kiosSilo.id,
          fertilizerId: urea.id,
        },
      },
      data: { currentQty: { decrement: qty1 } },
    });

    await prisma.stockMutation.create({
      data: {
        kioskId: kiosSilo.id,
        fertilizerId: urea.id,
        type: MutationType.OUT,
        qty: qty1,
        referenceId: trx1.id,
        note: `Penebusan oleh ${slamet.fullName} (${trx1Code})`,
        createdBy: "Pengelola UD Tani Makmur Silo",
        createdAt: trx1.createdAt,
      },
    });
  }

  const trx2Code = "TRX-SMPK-20260302-0002";
  const existingTrx2 = await prisma.redemption.findUnique({
    where: { receiptCode: trx2Code },
  });

  let trx2Id = existingTrx2?.id;

  if (!existingTrx2 && siti) {
    const qty2 = 100; // 2 sak = 100 kg
    const trx2 = await prisma.redemption.create({
      data: {
        receiptCode: trx2Code,
        kioskId: kiosSilo.id,
        farmerId: siti.id,
        fertilizerId: npk.id,
        seasonYear: DEFAULT_SEASON,
        qty: qty2,
        lockedHetPrice: npk.hetPrice,
        totalPrice: qty2 * npk.hetPrice,
        proofPhotoUrl: "/uploads/redemptions/sample-bukti.jpg",
        createdAt: new Date("2026-03-02T15:30:00.000Z"),
      },
    });
    trx2Id = trx2.id;

    await prisma.farmerQuota.update({
      where: {
        farmerId_fertilizerId_seasonYear: {
          farmerId: siti.id,
          fertilizerId: npk.id,
          seasonYear: DEFAULT_SEASON,
        },
      },
      data: { redeemedQty: { increment: qty2 } },
    });

    await prisma.kioskStock.update({
      where: {
        kioskId_fertilizerId: {
          kioskId: kiosSilo.id,
          fertilizerId: npk.id,
        },
      },
      data: { currentQty: { decrement: qty2 } },
    });

    await prisma.stockMutation.create({
      data: {
        kioskId: kiosSilo.id,
        fertilizerId: npk.id,
        type: MutationType.OUT,
        qty: qty2,
        referenceId: trx2.id,
        note: `Penebusan oleh ${siti.fullName} (${trx2Code})`,
        createdBy: "Pengelola UD Tani Makmur Silo",
        createdAt: trx2.createdAt,
      },
    });
  }

  if (trx2Id) {
    const existingAlert = await prisma.anomalyAlert.findFirst({
      where: {
        redemptionId: trx2Id,
        ruleType: AnomalyRuleType.ODD_HOURS,
      },
    });

    if (!existingAlert) {
      await prisma.anomalyAlert.create({
        data: {
          kioskId: kiosSilo.id,
          redemptionId: trx2Id,
          ruleType: AnomalyRuleType.ODD_HOURS,
          severity: AnomalySeverity.YELLOW,
          status: AnomalyStatus.OPEN,
          message:
            "Transaksi penebusan dilakukan di luar jam operasional wajar (22:30 WIB, antara 21:00–05:00 WIB) di UD Tani Makmur Silo.",
        },
      });
    }
  }

  await prisma.whistleblowReport.upsert({
    where: { ticketCode: "SMPK-2026-0001" },
    update: {},
    create: {
      ticketCode: "SMPK-2026-0001",
      kioskId: null,
      locationDetail: "Dusun Krajan, Desa Silo",
      category: ReportCategory.OVER_HET,
      description:
        "Oknum menjual NPK Phonska seharga Rp6.000 per kg (Rp300.000 per 50 kg) jauh di atas HET",
      evidencePhotoUrl: "/uploads/reports/sample-laporan.jpg",
      status: ReportStatus.VERIFIKASI_LAPANGAN,
      adminNote:
        "Tim pengawas Dinas Pertanian sedang melakukan verifikasi lapangan bersama aparat terkait.",
    },
  });

  console.log("Seeding SIMPUK (satuan kg) selesai dengan sukses!");
}

main()
  .catch((e) => {
    console.error("Gagal menjalankan seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

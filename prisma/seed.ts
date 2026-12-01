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
  console.log("Memulai seeding data SIMPUK...");
  ensureSampleUploads();

  const urea = await prisma.fertilizer.upsert({
    where: { code: "UREA" },
    update: { name: "Pupuk Urea Subsidi", hetPrice: 2250, unit: "kg" },
    create: { code: "UREA", name: "Pupuk Urea Subsidi", hetPrice: 2250, unit: "kg" },
  });

  const npk = await prisma.fertilizer.upsert({
    where: { code: "NPK" },
    update: { name: "Pupuk NPK Phonska Subsidi", hetPrice: 2300, unit: "kg" },
    create: { code: "NPK", name: "Pupuk NPK Phonska Subsidi", hetPrice: 2300, unit: "kg" },
  });

  const fertilizerByCode = { UREA: urea, NPK: npk } as const;

  const kiosksData = [
    {
      code: "KIOS-SILO-01",
      name: "UD Tani Makmur Silo",
      village: "Desa Silo",
      district: "Kec. Silo",
      address: "Jl. Raya Silo No. 14, Dusun Krajan, Desa Silo, Kec. Silo, Kab. Jember",
      email: "kios.silo@simpuk.id",
      managerName: "Pengelola UD Tani Makmur Silo",
      initialUrea: 6000,
      initialNpk: 5000,
      ureaRef: "SJ-DIST-2026-001",
      npkRef: "SJ-DIST-2026-002",
    },
    {
      code: "KIOS-SILO-02",
      name: "Kios Sumber Rejeki Garahan",
      village: "Desa Garahan",
      district: "Kec. Silo",
      address: "Jl. Raya Garahan No. 8, Desa Garahan, Kec. Silo, Kab. Jember",
      email: "kios.garahan@simpuk.id",
      managerName: "Pengelola Kios Sumber Rejeki Garahan",
      initialUrea: 4500,
      initialNpk: 3750,
      ureaRef: "SJ-DIST-2026-003",
      npkRef: "SJ-DIST-2026-004",
    },
    {
      code: "KIOS-SILO-03",
      name: "Kios Barokah Tani Sempolan",
      village: "Desa Sempolan",
      district: "Kec. Silo",
      address: "Jl. Raya Sempolan No. 27, Dusun Pasar, Desa Sempolan, Kec. Silo, Kab. Jember",
      email: "kios.sempolan@simpuk.id",
      managerName: "Pengelola Kios Barokah Tani Sempolan",
      initialUrea: 3200,
      initialNpk: 2800,
      ureaRef: "SJ-DIST-2026-005",
      npkRef: "SJ-DIST-2026-006",
    },
    {
      code: "KIOS-SILO-04",
      name: "UD Karya Tani Mulyorejo",
      village: "Desa Mulyorejo",
      district: "Kec. Silo",
      address: "Jl. Perkebunan Mulyorejo No. 5, Desa Mulyorejo, Kec. Silo, Kab. Jember",
      email: "kios.mulyorejo@simpuk.id",
      managerName: "Pengelola UD Karya Tani Mulyorejo",
      initialUrea: 950,
      initialNpk: 700,
      ureaRef: "SJ-DIST-2026-007",
      npkRef: "SJ-DIST-2026-008",
    },
  ];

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

  const kioskByCode: Record<string, { id: string; name: string; managerName: string }> = {};

  for (const k of kiosksData) {
    const kiosk = await prisma.kiosk.upsert({
      where: { code: k.code },
      update: {
        name: k.name,
        village: k.village,
        district: k.district,
        address: k.address,
        isActive: true,
      },
      create: {
        code: k.code,
        name: k.name,
        village: k.village,
        district: k.district,
        address: k.address,
        isActive: true,
      },
    });

    kioskByCode[k.code] = { id: kiosk.id, name: kiosk.name, managerName: k.managerName };

    await prisma.user.upsert({
      where: { email: k.email },
      update: {
        name: k.managerName,
        role: UserRole.KIOS,
        kioskId: kiosk.id,
        passwordHash,
      },
      create: {
        name: k.managerName,
        email: k.email,
        passwordHash,
        role: UserRole.KIOS,
        kioskId: kiosk.id,
      },
    });

    const initialEntries = [
      { fertilizer: urea, qty: k.initialUrea, ref: k.ureaRef },
      { fertilizer: npk, qty: k.initialNpk, ref: k.npkRef },
    ];

    for (const entry of initialEntries) {
      const existingIn = await prisma.stockMutation.findFirst({
        where: { referenceId: entry.ref },
      });
      if (!existingIn) {
        await prisma.stockMutation.create({
          data: {
            kioskId: kiosk.id,
            fertilizerId: entry.fertilizer.id,
            type: MutationType.IN,
            qty: entry.qty,
            referenceId: entry.ref,
            note: `Alokasi stok awal Musim Tanam ${DEFAULT_SEASON} - ${kiosk.name}`,
            createdBy: "Admin Dinas Pertanian Jember",
            createdAt: new Date("2026-02-25T01:00:00.000Z"),
          },
        });
      } else if (existingIn.qty !== entry.qty) {
        await prisma.stockMutation.update({
          where: { id: existingIn.id },
          data: { qty: entry.qty },
        });
      }
    }
  }

  const farmersData = [
    {
      nik: "3509120101750001",
      qrToken: "QR-TANI-SILO-0001",
      fullName: "Slamet Riyadi",
      village: "Desa Silo",
      district: "Kec. Silo",
      landAreaHa: 1.5,
      commodity: "Padi & Kopi",
      ureaQuota: 300,
      npkQuota: 300,
    },
    {
      nik: "3509120203800002",
      qrToken: "QR-TANI-SILO-0002",
      fullName: "Siti Aminah",
      village: "Desa Silo",
      district: "Kec. Silo",
      landAreaHa: 1.0,
      commodity: "Kopi",
      ureaQuota: 200,
      npkQuota: 250,
    },
    {
      nik: "3509120506780003",
      qrToken: "QR-TANI-SILO-0003",
      fullName: "Ahmad Fauzi",
      village: "Desa Silo",
      district: "Kec. Silo",
      landAreaHa: 2.0,
      commodity: "Padi",
      ureaQuota: 400,
      npkQuota: 400,
    },
    {
      nik: "3509121011820004",
      qrToken: "QR-TANI-GRHN-0004",
      fullName: "Hendro Wibowo",
      village: "Desa Garahan",
      district: "Kec. Silo",
      landAreaHa: 0.75,
      commodity: "Jagung",
      ureaQuota: 150,
      npkQuota: 150,
    },
    {
      nik: "3509121504900005",
      qrToken: "QR-TANI-GRHN-0005",
      fullName: "Nurul Hidayah",
      village: "Desa Garahan",
      district: "Kec. Silo",
      landAreaHa: 1.2,
      commodity: "Padi",
      ureaQuota: 250,
      npkQuota: 250,
    },
    {
      nik: "3509121808760006",
      qrToken: "QR-TANI-GRHN-0006",
      fullName: "Bambang Sutrisno",
      village: "Desa Garahan",
      district: "Kec. Silo",
      landAreaHa: 1.8,
      commodity: "Tembakau",
      ureaQuota: 350,
      npkQuota: 300,
    },
    {
      nik: "3509122105850007",
      qrToken: "QR-TANI-SMPL-0007",
      fullName: "Dewi Kartika",
      village: "Desa Sempolan",
      district: "Kec. Silo",
      landAreaHa: 1.25,
      commodity: "Kopi",
      ureaQuota: 250,
      npkQuota: 250,
    },
    {
      nik: "3509122409790008",
      qrToken: "QR-TANI-SMPL-0008",
      fullName: "Sugeng Pranoto",
      village: "Desa Sempolan",
      district: "Kec. Silo",
      landAreaHa: 1.6,
      commodity: "Jagung & Padi",
      ureaQuota: 300,
      npkQuota: 300,
    },
    {
      nik: "3509122712880009",
      qrToken: "QR-TANI-SMPL-0009",
      fullName: "Eko Wahyudi",
      village: "Desa Sempolan",
      district: "Kec. Silo",
      landAreaHa: 0.9,
      commodity: "Tembakau",
      ureaQuota: 200,
      npkQuota: 150,
    },
    {
      nik: "3509120307740010",
      qrToken: "QR-TANI-MLYR-0010",
      fullName: "Supriyadi",
      village: "Desa Mulyorejo",
      district: "Kec. Silo",
      landAreaHa: 1.4,
      commodity: "Padi",
      ureaQuota: 300,
      npkQuota: 300,
    },
    {
      nik: "3509120810830011",
      qrToken: "QR-TANI-MLYR-0011",
      fullName: "Yuli Astuti",
      village: "Desa Mulyorejo",
      district: "Kec. Silo",
      landAreaHa: 1.0,
      commodity: "Kopi & Jagung",
      ureaQuota: 200,
      npkQuota: 200,
    },
    {
      nik: "3509121402920012",
      qrToken: "QR-TANI-MLYR-0012",
      fullName: "Arif Rahman",
      village: "Desa Mulyorejo",
      district: "Kec. Silo",
      landAreaHa: 0.8,
      commodity: "Jagung",
      ureaQuota: 150,
      npkQuota: 150,
    },
  ];

  const farmerByNik: Record<string, { id: string; fullName: string }> = {};

  for (const f of farmersData) {
    const farmer = await prisma.farmer.upsert({
      where: { nik: f.nik },
      update: {
        qrToken: f.qrToken,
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

    farmerByNik[f.nik] = { id: farmer.id, fullName: farmer.fullName };

    for (const q of [
      { fertilizerId: urea.id, allocatedQty: f.ureaQuota },
      { fertilizerId: npk.id, allocatedQty: f.npkQuota },
    ]) {
      await prisma.farmerQuota.upsert({
        where: {
          farmerId_fertilizerId_seasonYear: {
            farmerId: farmer.id,
            fertilizerId: q.fertilizerId,
            seasonYear: DEFAULT_SEASON,
          },
        },
        update: { allocatedQty: q.allocatedQty },
        create: {
          farmerId: farmer.id,
          fertilizerId: q.fertilizerId,
          seasonYear: DEFAULT_SEASON,
          allocatedQty: q.allocatedQty,
          redeemedQty: 0,
        },
      });
    }
  }

  const redemptionsData: Array<{
    receiptCode: string;
    kioskCode: string;
    farmerNik: string;
    fertCode: "UREA" | "NPK";
    qty: number;
    createdAt: string;
  }> = [
    {
      receiptCode: "TRX-20260301-0001",
      kioskCode: "KIOS-SILO-01",
      farmerNik: "3509120101750001",
      fertCode: "UREA",
      qty: 150,
      createdAt: "2026-03-01T02:15:00.000Z",
    },
    {
      receiptCode: "TRX-20260302-0002",
      kioskCode: "KIOS-SILO-01",
      farmerNik: "3509120203800002",
      fertCode: "NPK",
      qty: 150,
      createdAt: "2026-03-02T15:30:00.000Z",
    },
    {
      receiptCode: "TRX-20260304-0003",
      kioskCode: "KIOS-SILO-01",
      farmerNik: "3509120506780003",
      fertCode: "UREA",
      qty: 400,
      createdAt: "2026-03-04T03:10:00.000Z",
    },
    {
      receiptCode: "TRX-20260305-0004",
      kioskCode: "KIOS-SILO-01",
      farmerNik: "3509120101750001",
      fertCode: "NPK",
      qty: 150,
      createdAt: "2026-03-05T04:20:00.000Z",
    },
    {
      receiptCode: "TRX-20260307-0005",
      kioskCode: "KIOS-SILO-02",
      farmerNik: "3509121011820004",
      fertCode: "UREA",
      qty: 150,
      createdAt: "2026-03-07T02:50:00.000Z",
    },
    {
      receiptCode: "TRX-20260307-0006",
      kioskCode: "KIOS-SILO-02",
      farmerNik: "3509121011820004",
      fertCode: "NPK",
      qty: 150,
      createdAt: "2026-03-07T03:05:00.000Z",
    },
    {
      receiptCode: "TRX-20260309-0007",
      kioskCode: "KIOS-SILO-02",
      farmerNik: "3509121504900005",
      fertCode: "NPK",
      qty: 150,
      createdAt: "2026-03-09T04:00:00.000Z",
    },
    {
      receiptCode: "TRX-20260311-0008",
      kioskCode: "KIOS-SILO-03",
      farmerNik: "3509122105850007",
      fertCode: "UREA",
      qty: 150,
      createdAt: "2026-03-11T01:30:00.000Z",
    },
    {
      receiptCode: "TRX-20260313-0009",
      kioskCode: "KIOS-SILO-03",
      farmerNik: "3509122409790008",
      fertCode: "NPK",
      qty: 200,
      createdAt: "2026-03-13T05:15:00.000Z",
    },
    {
      receiptCode: "TRX-20260315-0010",
      kioskCode: "KIOS-SILO-04",
      farmerNik: "3509120307740010",
      fertCode: "UREA",
      qty: 300,
      createdAt: "2026-03-15T16:10:00.000Z",
    },
  ];

  const redemptionByCode: Record<string, { id: string; kioskId: string }> = {};

  for (const t of redemptionsData) {
    const kiosk = kioskByCode[t.kioskCode];
    const farmer = farmerByNik[t.farmerNik];
    const fert = fertilizerByCode[t.fertCode];
    const txDate = new Date(t.createdAt);

    let redemption = await prisma.redemption.findUnique({
      where: { receiptCode: t.receiptCode },
    });

    if (!redemption) {
      redemption = await prisma.redemption.create({
        data: {
          receiptCode: t.receiptCode,
          kioskId: kiosk.id,
          farmerId: farmer.id,
          fertilizerId: fert.id,
          seasonYear: DEFAULT_SEASON,
          qty: t.qty,
          lockedHetPrice: fert.hetPrice,
          totalPrice: t.qty * fert.hetPrice,
          proofPhotoUrl: "/uploads/redemptions/sample-bukti.jpg",
          createdAt: txDate,
        },
      });
    }

    redemptionByCode[t.receiptCode] = { id: redemption.id, kioskId: kiosk.id };

    const existingOut = await prisma.stockMutation.findFirst({
      where: { referenceId: redemption.id, type: MutationType.OUT },
    });

    if (!existingOut) {
      await prisma.stockMutation.create({
        data: {
          kioskId: kiosk.id,
          fertilizerId: fert.id,
          type: MutationType.OUT,
          qty: t.qty,
          referenceId: redemption.id,
          note: `Penebusan oleh ${farmer.fullName} (${t.receiptCode})`,
          createdBy: kiosk.managerName,
          createdAt: txDate,
        },
      });
    }
  }

  for (const k of Object.values(kioskByCode)) {
    for (const fert of [urea, npk]) {
      const [inAgg, outAgg] = await Promise.all([
        prisma.stockMutation.aggregate({
          where: { kioskId: k.id, fertilizerId: fert.id, type: MutationType.IN },
          _sum: { qty: true },
        }),
        prisma.stockMutation.aggregate({
          where: { kioskId: k.id, fertilizerId: fert.id, type: MutationType.OUT },
          _sum: { qty: true },
        }),
      ]);
      const currentQty = Math.max(0, (inAgg._sum.qty ?? 0) - (outAgg._sum.qty ?? 0));
      await prisma.kioskStock.upsert({
        where: { kioskId_fertilizerId: { kioskId: k.id, fertilizerId: fert.id } },
        update: { currentQty },
        create: { kioskId: k.id, fertilizerId: fert.id, currentQty },
      });
    }
  }

  for (const farmer of Object.values(farmerByNik)) {
    for (const fert of [urea, npk]) {
      const redeemedAgg = await prisma.redemption.aggregate({
        where: { farmerId: farmer.id, fertilizerId: fert.id, seasonYear: DEFAULT_SEASON },
        _sum: { qty: true },
      });
      await prisma.farmerQuota.update({
        where: {
          farmerId_fertilizerId_seasonYear: {
            farmerId: farmer.id,
            fertilizerId: fert.id,
            seasonYear: DEFAULT_SEASON,
          },
        },
        data: { redeemedQty: redeemedAgg._sum.qty ?? 0 },
      });
    }
  }

  const anomaliesData = [
    {
      receiptCode: "TRX-20260302-0002",
      ruleType: AnomalyRuleType.ODD_HOURS,
      severity: AnomalySeverity.YELLOW,
      status: AnomalyStatus.OPEN,
      message:
        "Transaksi penebusan dilakukan di luar jam operasional wajar (22:30 WIB) di UD Tani Makmur Silo.",
      createdAt: "2026-03-02T15:31:00.000Z",
    },
    {
      receiptCode: "TRX-20260304-0003",
      ruleType: AnomalyRuleType.MAX_QUOTA_BURST,
      severity: AnomalySeverity.YELLOW,
      status: AnomalyStatus.FALSE_POSITIVE,
      message:
        "Ahmad Fauzi menebus 100% kuota Pupuk Urea Subsidi (400 kg) sekaligus. Verifikasi mengonfirmasi kebutuhan tanam lahan 2,0 Ha.",
      createdAt: "2026-03-04T03:11:00.000Z",
    },
    {
      receiptCode: "TRX-20260307-0006",
      ruleType: AnomalyRuleType.HIGH_FREQUENCY,
      severity: AnomalySeverity.RED,
      status: AnomalyStatus.INVESTIGATING,
      message:
        "Terdeteksi pola penebusan berulang dalam rentang waktu singkat untuk penerima yang sama di Kios Sumber Rejeki Garahan.",
      createdAt: "2026-03-07T03:06:00.000Z",
    },
    {
      receiptCode: "TRX-20260315-0010",
      ruleType: AnomalyRuleType.ODD_HOURS,
      severity: AnomalySeverity.RED,
      status: AnomalyStatus.RESOLVED,
      message:
        "Penebusan 300 kg Pupuk Urea Subsidi pada pukul 23:10 WIB di UD Karya Tani Mulyorejo telah diperiksa dan pengelola kios diberi pembinaan.",
      createdAt: "2026-03-15T16:11:00.000Z",
    },
  ];

  for (const a of anomaliesData) {
    const trx = redemptionByCode[a.receiptCode];
    if (!trx) continue;
    const existing = await prisma.anomalyAlert.findFirst({
      where: { redemptionId: trx.id, ruleType: a.ruleType },
    });
    if (!existing) {
      await prisma.anomalyAlert.create({
        data: {
          kioskId: trx.kioskId,
          redemptionId: trx.id,
          ruleType: a.ruleType,
          severity: a.severity,
          status: a.status,
          message: a.message,
          createdAt: new Date(a.createdAt),
        },
      });
    }
  }

  const reportsData = [
    {
      ticketCode: "LPR-2026-0001",
      kioskId: null,
      locationDetail: "Dusun Krajan, Desa Silo",
      category: ReportCategory.OVER_HET,
      description:
        "Oknum pengecer tidak resmi menjual Pupuk NPK Phonska seharga Rp6.000 per kg (Rp300.000 per 50 kg), jauh di atas HET resmi pemerintah.",
      status: ReportStatus.VERIFIKASI_LAPANGAN,
      adminNote:
        "Tim pengawas Dinas Pertanian sedang melakukan verifikasi lapangan bersama aparat desa setempat.",
      createdAt: "2026-03-03T04:00:00.000Z",
    },
    {
      ticketCode: "LPR-2026-0002",
      kioskId: kioskByCode["KIOS-SILO-02"].id,
      locationDetail: "Jl. Raya Garahan KM 4, Desa Garahan",
      category: ReportCategory.HOARDING,
      description:
        "Terdapat dugaan penyimpanan puluhan karung pupuk bersubsidi di gudang belakang yang tidak dikeluarkan saat petani datang menebus.",
      status: ReportStatus.DITERIMA,
      adminNote: null,
      createdAt: "2026-03-08T06:20:00.000Z",
    },
    {
      ticketCode: "LPR-2026-0003",
      kioskId: kioskByCode["KIOS-SILO-03"].id,
      locationDetail: "Dusun Pasar Baru, Desa Sempolan",
      category: ReportCategory.FAKE_DATA,
      description:
        "Terdapat pencatatan nama penerima yang sudah tidak berdomisili di desa pada daftar penebusan musim tanam berjalan.",
      status: ReportStatus.SELESAI,
      adminNote:
        "Data penerima telah diverifikasi bersama penyuluh pertanian, alokasi yang tidak sesuai telah dinonaktifkan dan direalokasi.",
      createdAt: "2026-03-10T02:45:00.000Z",
    },
    {
      ticketCode: "LPR-2026-0004",
      kioskId: kioskByCode["KIOS-SILO-04"].id,
      locationDetail: "Dusun Timur, Desa Mulyorejo",
      category: ReportCategory.OTHER,
      description:
        "Penjualan pupuk bersubsidi diwajibkan sepaket dengan produk non-subsidi sehingga memberatkan petani kecil.",
      status: ReportStatus.DITERIMA,
      adminNote: null,
      createdAt: "2026-03-14T08:15:00.000Z",
    },
    {
      ticketCode: "LPR-2026-0005",
      kioskId: kioskByCode["KIOS-SILO-01"].id,
      locationDetail: "Sekitar Gudang Lama, Desa Silo",
      category: ReportCategory.OVER_HET,
      description:
        "Laporan penjualan Urea di atas HET di area pasar, namun setelah dicek barang yang dijual merupakan pupuk non-subsidi komersial.",
      status: ReportStatus.DITOLAK,
      adminNote:
        "Hasil pemeriksaan lapangan menunjukkan produk yang difoto adalah pupuk non-subsidi komersial dan bukan pupuk bersubsidi pemerintah.",
      createdAt: "2026-03-12T05:00:00.000Z",
    },
  ];

  for (const r of reportsData) {
    await prisma.whistleblowReport.upsert({
      where: { ticketCode: r.ticketCode },
      update: {
        kioskId: r.kioskId,
        locationDetail: r.locationDetail,
        category: r.category,
        description: r.description,
        status: r.status,
        adminNote: r.adminNote,
      },
      create: {
        ticketCode: r.ticketCode,
        kioskId: r.kioskId,
        locationDetail: r.locationDetail,
        category: r.category,
        description: r.description,
        evidencePhotoUrl: "/uploads/reports/sample-laporan.jpg",
        status: r.status,
        adminNote: r.adminNote,
        createdAt: new Date(r.createdAt),
      },
    });
  }

  console.log("Seeding SIMPUK selesai dengan sukses!");
}

main()
  .catch((e) => {
    console.error("Gagal menjalankan seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

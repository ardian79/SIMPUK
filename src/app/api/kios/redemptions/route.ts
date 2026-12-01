import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { MutationType } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACTIVE_SEASON, generateReceiptCode, maskNik } from "@/lib/format";
import { saveUploadedPhoto, UploadValidationError } from "@/lib/upload";
import { evaluateAnomalies } from "@/lib/anomaly";

const redemptionInputSchema = z.object({
  farmerId: z.string().min(1, "Data petani wajib dipilih."),
  fertilizerId: z.string().min(1, "Jenis pupuk wajib dipilih."),
  qty: z.coerce
    .number()
    .int("Jumlah pupuk harus berupa bilangan bulat (kg).")
    .min(1, "Jumlah penebusan minimal 1 kg."),
});

class BusinessValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "KIOS" || !session.user.kioskId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const redemptions = await prisma.redemption.findMany({
    where: { kioskId: session.user.kioskId },
    include: {
      farmer: {
        select: {
          id: true,
          fullName: true,
          nik: true,
          village: true,
          district: true,
        },
      },
      fertilizer: {
        select: {
          id: true,
          code: true,
          name: true,
          unit: true,
        },
      },
      kiosk: {
        select: {
          id: true,
          code: true,
          name: true,
          address: true,
          village: true,
          district: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({
    redemptions: redemptions.map((r) => ({
      ...r,
      farmer: {
        ...r.farmer,
        maskedNik: maskNik(r.farmer.nik),
      },
    })),
  });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "KIOS" || !session.user.kioskId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const kioskId = session.user.kioskId;
  let savedPhotoUrl: string | null = null;

  try {
    const formData = await request.formData();

    const parsed = redemptionInputSchema.safeParse({
      farmerId: String(formData.get("farmerId") ?? ""),
      fertilizerId: String(formData.get("fertilizerId") ?? ""),
      qty: formData.get("qty"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input penebusan tidak valid." },
        { status: 400 }
      );
    }

    const { farmerId, fertilizerId, qty } = parsed.data;
    const proofFile = formData.get("proofPhoto") as File | null;
    savedPhotoUrl = await saveUploadedPhoto(proofFile, "redemptions");

    const txResult = await prisma.$transaction(async (tx) => {
      const [kiosk, fertilizer, farmer] = await Promise.all([
        tx.kiosk.findUnique({ where: { id: kioskId } }),
        tx.fertilizer.findUnique({ where: { id: fertilizerId } }),
        tx.farmer.findUnique({ where: { id: farmerId } }),
      ]);

      if (!kiosk || !kiosk.isActive) {
        throw new BusinessValidationError("Kios tidak aktif atau tidak ditemukan.", 403);
      }
      if (!fertilizer) {
        throw new BusinessValidationError("Jenis pupuk tidak ditemukan.", 404);
      }
      if (!farmer) {
        throw new BusinessValidationError("Data petani tidak ditemukan.", 404);
      }

      const quota = await tx.farmerQuota.findUnique({
        where: {
          farmerId_fertilizerId_seasonYear: {
            farmerId,
            fertilizerId,
            seasonYear: ACTIVE_SEASON,
          },
        },
      });

      if (!quota || quota.allocatedQty - quota.redeemedQty < qty) {
        throw new BusinessValidationError(
          "Jumlah penebusan melebihi sisa kuota petani.",
          400
        );
      }

      const kioskStock = await tx.kioskStock.findUnique({
        where: {
          kioskId_fertilizerId: {
            kioskId,
            fertilizerId,
          },
        },
      });

      if (!kioskStock || kioskStock.currentQty < qty) {
        throw new BusinessValidationError(
          "Stok pupuk di kios tidak mencukupi.",
          400
        );
      }

      // Atomic conditional updates untuk mencegah race condition / stok negatif
      const updatedQuotaCount = await tx.farmerQuota.updateMany({
        where: {
          id: quota.id,
          redeemedQty: { lte: quota.allocatedQty - qty },
        },
        data: {
          redeemedQty: { increment: qty },
        },
      });

      if (updatedQuotaCount.count === 0) {
        throw new BusinessValidationError(
          "Jumlah penebusan melebihi sisa kuota petani.",
          400
        );
      }

      const updatedStockCount = await tx.kioskStock.updateMany({
        where: {
          id: kioskStock.id,
          currentQty: { gte: qty },
        },
        data: {
          currentQty: { decrement: qty },
        },
      });

      if (updatedStockCount.count === 0) {
        throw new BusinessValidationError(
          "Stok pupuk di kios tidak mencukupi.",
          400
        );
      }

      // Generate receiptCode unik
      let receiptCode = generateReceiptCode();
      for (let i = 0; i < 5; i++) {
        const exists = await tx.redemption.findUnique({
          where: { receiptCode },
          select: { id: true },
        });
        if (!exists) break;
        receiptCode = generateReceiptCode();
      }

      // Harga terkunci 100% dari database (HET resmi)
      const lockedHetPrice = fertilizer.hetPrice;
      const totalPrice = qty * lockedHetPrice;

      const redemption = await tx.redemption.create({
        data: {
          receiptCode,
          kioskId,
          farmerId,
          fertilizerId,
          seasonYear: ACTIVE_SEASON,
          qty,
          lockedHetPrice,
          totalPrice,
          proofPhotoUrl: savedPhotoUrl!,
        },
        include: {
          kiosk: {
            select: {
              id: true,
              code: true,
              name: true,
              address: true,
              village: true,
              district: true,
            },
          },
          farmer: {
            select: {
              id: true,
              fullName: true,
              nik: true,
              village: true,
              district: true,
            },
          },
          fertilizer: {
            select: {
              id: true,
              code: true,
              name: true,
              unit: true,
            },
          },
        },
      });

      await tx.stockMutation.create({
        data: {
          kioskId,
          fertilizerId,
          type: MutationType.OUT,
          qty,
          referenceId: redemption.id,
          note: `Penebusan oleh ${farmer.fullName} (${receiptCode})`,
          createdBy: session.user.name ?? session.user.email ?? "Petugas Kios",
        },
      });

      const remainingQuota = quota.allocatedQty - (quota.redeemedQty + qty);

      return {
        redemption,
        remainingQuota,
        allocatedQty: quota.allocatedQty,
        kioskName: kiosk.name,
        farmerName: farmer.fullName,
        fertilizerName: fertilizer.name,
      };
    });

    // Evaluasi 3 aturan deteksi anomali setelah transaksi commit
    const triggeredAnomalies = await evaluateAnomalies({
      redemption: txResult.redemption,
      kioskName: txResult.kioskName,
      farmerName: txResult.farmerName,
      fertilizerName: txResult.fertilizerName,
      allocatedQty: txResult.allocatedQty,
    });

    return NextResponse.json(
      {
        redemption: {
          ...txResult.redemption,
          farmer: {
            ...txResult.redemption.farmer,
            maskedNik: maskNik(txResult.redemption.farmer.nik),
          },
        },
        remainingQuota: txResult.remainingQuota,
        anomalyCount: triggeredAnomalies.length,
      },
      { status: 201 }
    );
  } catch (err) {
    // Hapus file foto jika transaksi dibatalkan agar tidak ada orphan file
    if (savedPhotoUrl) {
      const fullPath = path.join(process.cwd(), "public", savedPhotoUrl);
      await fs.unlink(fullPath).catch(() => {});
    }

    if (err instanceof UploadValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof BusinessValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }

    console.error("Error processing redemption:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses penebusan." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACTIVE_SEASON, maskNik } from "@/lib/format";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "KIOS" || !session.user.kioskId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (!q) {
    return NextResponse.json(
      { error: "Masukkan 16 digit NIK atau scan Kartu QR petani." },
      { status: 400 }
    );
  }

  const farmer = await prisma.farmer.findFirst({
    where: {
      OR: [{ nik: q }, { qrToken: q }],
    },
    include: {
      quotas: {
        where: { seasonYear: ACTIVE_SEASON },
        include: {
          fertilizer: {
            select: {
              id: true,
              code: true,
              name: true,
              hetPrice: true,
              unit: true,
            },
          },
        },
        orderBy: { fertilizer: { code: "asc" } },
      },
    },
  });

  if (!farmer) {
    return NextResponse.json(
      {
        error: `Petani dengan NIK/QR tersebut tidak ditemukan di data e-RDKK ${ACTIVE_SEASON}.`,
      },
      { status: 404 }
    );
  }

  const kioskStocks = await prisma.kioskStock.findMany({
    where: { kioskId: session.user.kioskId },
    select: { fertilizerId: true, currentQty: true },
  });
  const stockMap = new Map(kioskStocks.map((s) => [s.fertilizerId, s.currentQty]));

  return NextResponse.json({
    seasonYear: ACTIVE_SEASON,
    farmer: {
      id: farmer.id,
      nik: farmer.nik,
      maskedNik: maskNik(farmer.nik),
      qrToken: farmer.qrToken,
      fullName: farmer.fullName,
      village: farmer.village,
      district: farmer.district,
      landAreaHa: farmer.landAreaHa,
      commodity: farmer.commodity,
    },
    quotas: farmer.quotas.map((quota) => ({
      id: quota.id,
      fertilizerId: quota.fertilizer.id,
      fertilizerCode: quota.fertilizer.code,
      fertilizerName: quota.fertilizer.name,
      unit: quota.fertilizer.unit,
      hetPrice: quota.fertilizer.hetPrice,
      allocatedQty: quota.allocatedQty,
      redeemedQty: quota.redeemedQty,
      remainingQty: Math.max(0, quota.allocatedQty - quota.redeemedQty),
      kioskStockQty: stockMap.get(quota.fertilizer.id) ?? 0,
    })),
  });
}

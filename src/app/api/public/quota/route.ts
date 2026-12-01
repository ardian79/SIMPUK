import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ACTIVE_SEASON, maskName, maskNik } from "@/lib/format";

export async function GET(request: NextRequest) {
  const nik = (request.nextUrl.searchParams.get("nik") ?? "").trim();

  if (!/^\d{16}$/.test(nik)) {
    return NextResponse.json(
      { error: "NIK harus terdiri dari tepat 16 digit angka." },
      { status: 400 }
    );
  }

  const farmer = await prisma.farmer.findUnique({
    where: { nik },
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

  if (!farmer || farmer.quotas.length === 0) {
    return NextResponse.json(
      {
        error: `Data petani dengan NIK tersebut tidak terdaftar di e-RDKK musim tanam ${ACTIVE_SEASON}.`,
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    seasonYear: ACTIVE_SEASON,
    farmer: {
      id: farmer.id,
      maskedName: maskName(farmer.fullName),
      fullName: farmer.fullName,
      maskedNik: maskNik(farmer.nik),
      qrToken: farmer.qrToken,
      village: farmer.village,
      district: farmer.district,
      landAreaHa: farmer.landAreaHa,
      commodity: farmer.commodity,
    },
    quotas: farmer.quotas.map((q) => ({
      id: q.id,
      fertilizerId: q.fertilizer.id,
      fertilizerCode: q.fertilizer.code,
      fertilizerName: q.fertilizer.name,
      unit: q.fertilizer.unit,
      hetPrice: q.fertilizer.hetPrice,
      allocatedQty: q.allocatedQty,
      redeemedQty: q.redeemedQty,
      remainingQty: Math.max(0, q.allocatedQty - q.redeemedQty),
    })),
  });
}

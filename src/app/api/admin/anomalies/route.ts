import { NextRequest, NextResponse } from "next/server";
import { AnomalySeverity, AnomalyStatus } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { maskNik } from "@/lib/format";

const updateAnomalySchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(AnomalyStatus),
});

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const statusParam = request.nextUrl.searchParams.get("status");
  const severityParam = request.nextUrl.searchParams.get("severity");

  const where: {
    status?: AnomalyStatus;
    severity?: AnomalySeverity;
  } = {};

  if (statusParam && Object.values(AnomalyStatus).includes(statusParam as AnomalyStatus)) {
    where.status = statusParam as AnomalyStatus;
  }
  if (
    severityParam &&
    Object.values(AnomalySeverity).includes(severityParam as AnomalySeverity)
  ) {
    where.severity = severityParam as AnomalySeverity;
  }

  const anomalies = await prisma.anomalyAlert.findMany({
    where,
    include: {
      kiosk: {
        select: { id: true, code: true, name: true, village: true, district: true },
      },
      redemption: {
        select: {
          id: true,
          receiptCode: true,
          qty: true,
          lockedHetPrice: true,
          totalPrice: true,
          proofPhotoUrl: true,
          createdAt: true,
          farmer: {
            select: { fullName: true, nik: true, village: true },
          },
          fertilizer: {
            select: { code: true, name: true, unit: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    anomalies: anomalies.map((a) => ({
      ...a,
      redemption: {
        ...a.redemption,
        farmer: {
          ...a.redemption.farmer,
          maskedNik: maskNik(a.redemption.farmer.nik),
        },
      },
    })),
  });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateAnomalySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Status anomali tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.anomalyAlert.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });

    return NextResponse.json({ anomaly: updated });
  } catch (err) {
    console.error("Error updating anomaly:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status anomali." },
      { status: 500 }
    );
  }
}
